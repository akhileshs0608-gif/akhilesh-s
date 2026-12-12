const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3050;
const PUBLIC_DIR = path.join(__dirname, 'public');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

function sendJson(res, statusCode, data) {
  res.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
}

function readJsonBody(req, maxBytes = 20 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(new Error('Payload too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve(raw ? JSON.parse(raw) : {});
      } catch (err) {
        reject(new Error('Invalid JSON payload'));
      }
    });
    req.on('error', reject);
  });
}

async function callGeminiHairEdit({ apiKey, imageBase64, mimeType, haircutName, haircutPrompt, hairColor, faceShape }) {
  const models = [
    'gemini-2.5-flash-image',
    'gemini-2.0-flash-exp-image-generation',
  ];

  const colorInstruction = hairColor && hairColor !== 'natural'
    ? `Use ${hairColor} hair color with realistic natural lighting and subtle highlights.`
    : `Keep the person's exact natural hair color, texture, and lighting.`;

  const prompt = [
    `Edit ONLY the hairstyle of the person in this photo.`,
    `Change their haircut to: "${haircutName}" — ${haircutPrompt}.`,
    colorInstruction,
    `Detected face shape context: ${faceShape || 'natural'}. Tailor the hair volume, fringe, and framing naturally to their exact head geometry and hairline.`,
    `STRICT IDENTITY-LOCK RULES (CRITICAL):`,
    `1. Do NOT change, morph, beautify, smooth, age, or alter the person's face in ANY way.`,
    `2. Eyes, eyebrows, nose, lips, teeth, jawline, cheeks, ears, skin tone, blemishes, facial hair/beard, glasses, and expression MUST remain 100% identical to the original photo.`,
    `3. Keep head pose, camera angle, lighting on the face, clothing, and background completely unchanged.`,
    `4. Only modify the hair region and blend the hairline and shadows naturally onto the forehead and temples for a seamless photorealistic result.`,
  ].join('\n');

  let lastError = null;

  for (const model of models) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const body = {
      contents: [
        {
          role: 'user',
          parts: [
            { text: prompt },
            {
              inlineData: {
                mimeType: mimeType || 'image/jpeg',
                data: imageBase64,
              },
            },
          ],
        },
      ],
      generationConfig: {
        responseModalities: ['TEXT', 'IMAGE'],
      },
    };

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const data = await response.json();
      if (!response.ok) {
        const msg = data?.error?.message || `HTTP ${response.status}`;
        lastError = `${model}: ${msg}`;
        // If invalid API key, fail fast without trying fallback model
        if (response.status === 400 && /API key/i.test(msg)) {
          throw new Error(msg);
        }
        continue;
      }

      const candidates = data?.candidates || [];
      for (const cand of candidates) {
        const parts = cand?.content?.parts || [];
        const imgPart = parts.find((p) => p.inlineData && p.inlineData.data);
        if (imgPart) {
          return {
            imageBase64: imgPart.inlineData.data,
            mimeType: imgPart.inlineData.mimeType || 'image/png',
            model,
          };
        }
      }
      lastError = `${model}: No image returned by model`;
    } catch (err) {
      lastError = err.message || String(err);
      if (/API key/i.test(lastError)) break;
    }
  }

  throw new Error(lastError || 'AI image generation failed');
}

const server = http.createServer(async (req, res) => {
  const urlObj = new URL(req.url, `http://${req.headers.host}`);
  const pathname = urlObj.pathname;

  // API endpoints
  if (pathname === '/api/status' && req.method === 'GET') {
    return sendJson(res, 200, {
      ok: true,
      serverHasGeminiKey: Boolean(process.env.GEMINI_API_KEY),
      version: '1.0.0',
    });
  }

  if (pathname === '/api/edit-hair' && req.method === 'POST') {
    try {
      const body = await readJsonBody(req);
      const apiKey = (body.apiKey || process.env.GEMINI_API_KEY || '').trim();
      if (!apiKey) {
        return sendJson(res, 400, {
          error: 'NO_API_KEY',
          message: 'Add a free Gemini API key in AI Settings (or set GEMINI_API_KEY env var) for photorealistic AI hair generation.',
        });
      }
      if (!body.imageBase64 || !body.haircutName) {
        return sendJson(res, 400, { error: 'BAD_REQUEST', message: 'Missing imageBase64 or haircutName.' });
      }

      const result = await callGeminiHairEdit({
        apiKey,
        imageBase64: body.imageBase64,
        mimeType: body.mimeType || 'image/jpeg',
        haircutName: body.haircutName,
        haircutPrompt: body.haircutPrompt || body.haircutName,
        hairColor: body.hairColor || 'natural',
        faceShape: body.faceShape || '',
      });

      return sendJson(res, 200, {
        ok: true,
        imageBase64: result.imageBase64,
        mimeType: result.mimeType,
        model: result.model,
      });
    } catch (err) {
      return sendJson(res, 502, {
        error: 'AI_EDIT_FAILED',
        message: err.message || 'Failed to generate AI haircut edit.',
      });
    }
  }

  // Static files
  let filePath = pathname === '/' ? path.join(PUBLIC_DIR, 'index.html') : path.join(PUBLIC_DIR, pathname);
  const resolved = path.resolve(filePath);
  if (!resolved.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    return res.end('Forbidden');
  }

  fs.readFile(resolved, (err, content) => {
    if (err) {
      if (err.code === 'ENOENT') {
        res.writeHead(404);
        return res.end('Not found');
      }
      res.writeHead(500);
      return res.end('Server error');
    }
    const ext = path.extname(resolved).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
      'Cache-Control': 'no-cache',
    });
    res.end(content);
  });
});

server.listen(PORT, () => {
  console.log(`HairMatch AI server running at http://localhost:${PORT}`);
});
