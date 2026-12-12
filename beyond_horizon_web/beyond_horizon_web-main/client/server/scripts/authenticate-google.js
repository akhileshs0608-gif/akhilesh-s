const fs = require('fs').promises;
const path = require('path');
const readline = require('readline');
const { google } = require('googleapis');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

async function authenticateGoogle() {
  try {
    console.log('=== Google Calendar Authentication ===\n');
    
    // 1. Load credentials from your existing file
    const credsPath = path.join(__dirname, '../configs/google-service-account.json');
    const content = await fs.readFile(credsPath, 'utf8');
    const credentials = JSON.parse(content);
    
    if (!credentials.web) {
      console.error('❌ Error: Your google-service-account.json file should have "web" credentials.');
      console.log('\nMake sure your file looks like this:');
      console.log(JSON.stringify({
        web: {
          client_id: "YOUR_GOOGLE_CLIENT_ID",
          project_id: "elevated-hall-360507",
          auth_uri: "https://accounts.google.com/o/oauth2/auth",
          token_uri: "https://oauth2.googleapis.com/token",
          auth_provider_x509_cert_url: "https://www.googleapis.com/oauth2/v1/certs",
          client_secret: "YOUR_GOOGLE_CLIENT_SECRET",
          redirect_uris: ["http://localhost:3005/oauth2callback"]
        }
      }, null, 2));
      rl.close();
      return;
    }
    
    const { client_id, client_secret } = credentials.web;
    
    // 2. Create OAuth2 client
    const oauth2Client = new google.auth.OAuth2(
      client_id,
      client_secret,
      'http://localhost:3005/oauth2callback'
    );
    
    // 3. Generate auth URL with proper scopes
    const scopes = [
      'https://www.googleapis.com/auth/calendar',
      'https://www.googleapis.com/auth/calendar.events'
    ];
    
    const authUrl = oauth2Client.generateAuthUrl({
      access_type: 'offline',
      scope: scopes,
      prompt: 'consent'
    });
    
    console.log('✅ STEP 1: Open this URL in your browser:');
    console.log('\n' + authUrl + '\n');
    
    console.log('✅ STEP 2: Sign in with your Google account');
    console.log('✅ STEP 3: Click "Allow" to grant permissions');
    console.log('✅ STEP 4: You will be redirected to a URL');
    console.log('✅ STEP 5: Copy the "code" parameter from the URL\n');
    console.log('Example URL: http://localhost:3000/oauth2callback?code=4/0AfJohXk...&scope=...');
    console.log('Copy the code value after "code="\n');
    
    rl.question('Enter the authorization code: ', async (code) => {
      try {
        console.log('\n🔄 Exchanging code for tokens...');
        
        // 4. Exchange code for tokens
        const { tokens } = await oauth2Client.getToken(code.trim());
        
        // 5. Save tokens to file
        const tokenPath = path.join(__dirname, '../configs/google-token.json');
        await fs.writeFile(tokenPath, JSON.stringify(tokens, null, 2));
        
        console.log('\n🎉 SUCCESS! Authentication complete!');
        console.log('✅ Token saved to: configs/google-token.json');
        
        console.log('\n📋 Token details:');
        console.log('• Access Token:', tokens.access_token ? '✅ Present' : '❌ Missing');
        console.log('• Refresh Token:', tokens.refresh_token ? '✅ Present' : '❌ Missing');
        console.log('• Token Type:', tokens.token_type);
        console.log('• Scope:', tokens.scope);
        console.log('• Expires:', tokens.expiry_date ? new Date(tokens.expiry_date).toLocaleString() : 'Unknown');
        
        // 6. Test the connection
        console.log('\n🧪 Testing connection to Google Calendar...');
        oauth2Client.setCredentials(tokens);
        const calendar = google.calendar({ version: 'v3', auth: oauth2Client });
        
        // Test by getting calendar list
        const calendarList = await calendar.calendarList.list();
        console.log(`✅ Connected! Found ${calendarList.data.items?.length || 0} calendar(s)`);
        
        if (calendarList.data.items && calendarList.data.items.length > 0) {
          console.log('Primary calendar:', calendarList.data.items[0].summary);
        }
        
        console.log('\n✅ Your Google Calendar service is now ready to use!');
        console.log('\nYou can now:');
        console.log('1. Book appointments with real Google Meet links');
        console.log('2. Events will be added to Google Calendar');
        console.log('3. Invitations will be sent to attendees');
        
      } catch (error) {
        console.error('\n❌ Authentication failed:', error.message);
        console.error('\n🔧 Troubleshooting:');
        console.error('1. Code might be expired - get a fresh one');
        console.error('2. Check if redirect_uri matches in Google Cloud Console');
        console.error('3. Ensure Calendar API is enabled in Google Cloud Console');
        console.error('4. Make sure you have a Google account with Calendar access');
      } finally {
        rl.close();
      }
    });
    
  } catch (error) {
    console.error('❌ Setup error:', error.message);
    console.log('\nMake sure configs/google-service-account.json exists with proper OAuth 2.0 credentials.');
    rl.close();
  }
}

// Run the authentication
authenticateGoogle();