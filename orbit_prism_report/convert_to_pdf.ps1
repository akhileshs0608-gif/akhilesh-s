$docxPath = "C:\Users\deepa\.gemini\antigravity\scratch\orbit_prism_report\ORBIT_PRISM_Professional_Documentation.docx"
$pdfPath = "C:\Users\deepa\.gemini\antigravity\scratch\orbit_prism_report\ORBIT_PRISM_Professional_Documentation.pdf"

try {
    $word = New-Object -ComObject Word.Application
    $word.Visible = $false
    $doc = $word.Documents.Open($docxPath)
    $doc.SaveAs([ref]$pdfPath, [ref]17) # 17 = wdFormatPDF
    $doc.Close()
    $word.Quit()
    Write-Output "PDF conversion successful: $pdfPath"
} catch {
    Write-Output "COM error: $($_.Exception.Message)"
}
