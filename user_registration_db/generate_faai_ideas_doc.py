from docx import Document
from docx.shared import Pt, Inches, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT

def build_unique_teaching_methods_docx():
    doc = Document()

    for section in doc.sections:
        section.top_margin = Inches(0.7)
        section.bottom_margin = Inches(0.7)
        section.left_margin = Inches(0.75)
        section.right_margin = Inches(0.75)

    # Title
    title = doc.add_paragraph()
    title.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r_title = title.add_run("FIRST AI ACADEMY (FAAI)\n10 Unique Interactive Teaching Methods Blueprint")
    r_title.bold = True
    r_title.font.size = Pt(20)
    r_title.font.color.rgb = RGBColor(76, 29, 149)

    sub = doc.add_paragraph()
    sub.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r_sub = sub.add_run(
        "Original, Curiosity-Driven Pedagogical Methods for Teaching Old Tech (Era 1), New Tech (Era 2), and Future AI (Era 3) "
        "to Small Children & Underprivileged Learners — Ready to Merge with the FAAI Website & Study Roadmap"
    )
    r_sub.italic = True
    r_sub.font.size = Pt(11)
    r_sub.font.color.rgb = RGBColor(71, 85, 105)

    doc.add_paragraph("_" * 78)

    # Section 1: Quick 1-Line Summary with Simple Examples
    h1 = doc.add_heading("1. Quick 1-Line Summary of All 10 Teaching Methods (With Simple Examples)", level=1)
    h1.runs[0].font.color.rgb = RGBColor(30, 58, 138)

    methods = [
        {
            "name": "Method 1: 'What If It Vanished?' (Reverse-History Simulation Teaching)",
            "one_line": "Teach the importance of any technology by letting the child press a button to ERASE that invention from the world and watch what breaks in daily life.",
            "example": "If the child clicks 'Erase Silicon Microchips' in Era 2, their Cartoon Mentor's smartphone suddenly inflates into a 30-ton room-sized ENIAC computer that crushes their school bag!",
            "how_to_merge": "Add a '⚡ What If This Never Existed?' button inside Step 1 (Mentor Lesson) on your Study Roadmap modal."
        },
        {
            "name": "Method 2: '3-Era Time-Morph Lens' (One Real-Life Task Across 300 Years)",
            "one_line": "Instead of teaching Old Tech, New Tech, and AI as separate textbook chapters, the child points a 'Time-Morph Lens' at ONE everyday life task and morphs it live across Era 1, Era 2, and Era 3.",
            "example": "For the task 'Talking to Grandma in Another Village': Tap Era 1 -> releases a Messenger Pigeon (3 days); Tap Era 2 -> sends a WhatsApp video call (1 second); Tap Era 3 -> activates an AI Live Voice Translator that speaks in Grandma's local dialect!",
            "how_to_merge": "Merges into the top of Step 1 on every map node as a 3-button '[Era 1] -> [Era 2] -> [Era 3]' live morph preview."
        },
        {
            "name": "Method 3: 'Be the Machine!' (First-Person Role-Play Empathy Method)",
            "one_line": "The child plays AS the machine's brain for 20 seconds under a timer—feeling firsthand why Old Tech was exhausting, why New Tech is fast, and why AI is needed.",
            "example": "To understand why farmers need AI Computer Vision, the child tries sorting 40 healthy vs. diseased crop leaves by hand in 8 seconds (and runs out of time!), then switches on the 'AI Neural Scanner' which sorts all 40 leaves in 0.4 seconds.",
            "how_to_merge": "Replaces passive reading in Step 1's Mini-Lab with a 15-second 'Try Doing It Like a Human vs. Like an AI' challenge."
        },
        {
            "name": "Method 4: 'Cartoon Mentor Debate Arena' (Two Mentors Argue, Student Is the Judge)",
            "one_line": "Two Cartoon Mentors debate two different eras of technology out loud in front of the student, and the student learns by acting as the Judge who decides who made the smarter point.",
            "example": "Chhota Bheem argues 'Old Tech mechanical gears are best because they never need Wi-Fi!' while Ben 10 argues 'Era 3 AI software is better because it can learn new tricks!'—and the child records a Voice Note to deliver the final verdict.",
            "how_to_merge": "Appears on the Recall Bridge Stages (R1, R2, R3) where the student's Mentor invites a second Cartoon Mentor for a 30-second friendly debate."
        },
        {
            "name": "Method 5: 'Explain It to Baby-Bot!' (The 5-Year-Old Feynman Teaching Method)",
            "one_line": "After the Cartoon Mentor teaches a concept, a tiny confused 'Baby Robot' pops up who doesn't understand textbook words, and the child must explain the idea in their own simple spoken words to light up Baby-Bot's bulb.",
            "example": "Instead of reciting a memorized definition of 'Hardware vs. Software,' the child speaks into the mic: 'Baby-Bot, Hardware is your metal body that I can touch, and Software is the thoughts and instructions inside your head!'",
            "how_to_merge": "Merges directly into Step 2's Voice Note / Typed Viva box on Boss Viva nodes (V1, V2, V3)."
        },
        {
            "name": "Method 6: 'Spot the AI Lie!' (Detective Fact-Checker Teaching Method)",
            "one_line": "Teaches children both the topic AND critical thinking by having a glitchy robot tell 2 true facts and 1 sneaky lie ('AI Hallucination'), challenging the child to catch the lie.",
            "example": "In Stage 3 (ENIAC), the glitchy robot says: (1) ENIAC used 18,000 glass vacuum tubes, (2) ENIAC weighed 30 tons, (3) People carried ENIAC in their pocket to play mobile games. The child taps #3 to bust the lie!",
            "how_to_merge": "Slots directly into Step 2 (Quick Test) as a fun '🕵️ Detective Mode' toggle alongside standard questions."
        },
        {
            "name": "Method 7: 'Village & Kitchen Analogy Bridge' (Zero-Jargon Everyday Comparison Method)",
            "one_line": "Every complex technology or AI term is taught first through a familiar kitchen, farm, or village object that even a poor child who has never owned a computer already understands.",
            "example": "Before using the word 'CPU' or 'RAM,' Chhota Bheem explains: 'A computer works just like Tuntun Mausi's kitchen! The Recipe Book is Software, the Cooking Stove is the CPU, and the Laddoo coming out is the Output!'",
            "how_to_merge": "Adds a '🏡 Real-Life Village Example' speech toggle inside every Step 1 Mentor Lesson."
        },
        {
            "name": "Method 8: 'Rhythm & Catchphrase Memory Chant' (Musical Call-and-Response Method)",
            "one_line": "Turns core definitions into a 10-second rhythmic cartoon chant where the Mentor speaks the first half of the beat and the child shouts the key word into the microphone.",
            "example": "Ash & Pikachu chant: 'When I type, it goes IN—that is...' (Child shouts: 'INPUT!') '...The microchip thinks fast—that is...' (Child shouts: 'CPU!') '...The screen shows the picture—that is...' (Child shouts: 'OUTPUT! Pika-Pika!').",
            "how_to_merge": "Uses the existing Web Speech API microphone button in Step 1/Step 2 for 10-second voice call-and-response."
        },
        {
            "name": "Method 9: 'Mystery Sound & Shadow Hook' (Curiosity-Before-Theory Method)",
            "one_line": "Never start a lesson with a boring title—start every stage with a mysterious real-world sound or shadow silhouette so the child's brain asks 'What is that?!' before the Mentor explains it.",
            "example": "Stage 1.2 opens with the urgent 'BEEP-BEEP-BEEP-DASH' sound of a telegraph wire in a storm; the child clicks 'Decode Mystery Sound' and Jackie Chan reveals how Morse Code sent messages across oceans.",
            "how_to_merge": "Plays automatically via Web Audio API when the student first clicks a pedestal on the Study Roadmap."
        },
        {
            "name": "Method 10: 'Combo-Inventor Lab' (Fuse Old Tech + New Tech + AI to Invent the Future)",
            "one_line": "At the end of a level, the child combines 1 Old Tech item + 1 New Tech item + 1 AI power to invent their own helpful tool for their family or community.",
            "example": "Child combines [Era 1 Bicycle Wheel] + [Era 2 Solar Panel & GPS] + [Era 3 AI Camera] = 'A Solar AI Village Ambulance Cart that guides itself to sick patients!'",
            "how_to_merge": "Unlocks inside the Bottom-Right '🃏 CARDS' button on the Study Roadmap where kids fuse their unlocked Invention Cards."
        }
    ]

    for m in methods:
        p = doc.add_paragraph()
        r_name = p.add_run(m["name"] + "\n")
        r_name.bold = True
        r_name.font.size = Pt(12)
        r_name.font.color.rgb = RGBColor(109, 40, 217)

        r_l1 = p.add_run("• 1-Line Teaching Method: ")
        r_l1.bold = True
        p.add_run(m["one_line"] + "\n")

        r_ex = p.add_run("• Simple Example: ")
        r_ex.bold = True
        r_ex.font.color.rgb = RGBColor(180, 83, 9)
        p.add_run(m["example"] + "\n")

        r_mg = p.add_run("• How It Merges with FAAI Website: ")
        r_mg.bold = True
        r_mg.font.color.rgb = RGBColor(5, 150, 105)
        p.add_run(m["how_to_merge"])

    # Section 2: Comparison Table
    h2 = doc.add_heading("2. Why These Teaching Methods Make Kids Want to Learn Every Day", level=1)
    h2.runs[0].font.color.rgb = RGBColor(30, 58, 138)

    table = doc.add_table(rows=1, cols=4)
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.style = "Table Grid"
    headers = ["Unique Teaching Method", "Traditional Boring Way", "FAAI Interactive Way", "Where It Connects in FAAI"]
    for i, h_text in enumerate(headers):
        table.rows[0].cells[i].text = h_text
        for p in table.rows[0].cells[i].paragraphs:
            for r in p.runs:
                r.bold = True

    rows_data = [
        ("1. What If It Vanished?", "Memorizing dates of inventions", "Erasing the invention & watching what breaks", "Step 1 Lesson Modal"),
        ("2. 3-Era Time-Morph Lens", "Reading 3 separate chapters", "Morphing 1 daily task across 1800, 2005 & 2030", "Step 1 Era Toggle"),
        ("3. Be the Machine!", "Reading 'AI is fast'", "Racing against an AI scanner for 15 seconds", "Step 1 Mini-Lab"),
        ("4. Cartoon Debate Arena", "Single teacher lecture", "Ben 10 vs. Bheem debate; student is Judge", "Recall Nodes (R1, R2, R3)"),
        ("5. Explain to Baby-Bot", "Copying textbook answers", "Explaining in simple spoken words to Baby-Bot", "Step 2 Boss Viva (V1, V2, V3)"),
        ("6. Spot the AI Lie!", "True/False worksheet", "Catching a glitchy robot's sneaky lie", "Step 2 Quick Test"),
        ("7. Village Analogy Bridge", "Hard English tech jargon", "Comparing CPU/Software to a Village Kitchen", "Step 1 Analogy Button"),
        ("8. Rhythm Memory Chant", "Silent reading", "Shouting key words on the beat into the mic", "Voice Mic Button"),
        ("9. Mystery Sound Hook", "Starting with a definition", "Starting with a mystery telegraph/engine sound", "Stage Open Audio Hook"),
        ("10. Combo-Inventor Lab", "Passive card collection", "Fusing Old + New + AI cards to invent tools", "Bottom-Right Cards Deck")
    ]

    for rd in rows_data:
        cells = table.add_row().cells
        for i, val in enumerate(rd):
            cells[i].text = val

    out_path = r"C:\Users\deepa\.gemini\antigravity\scratch\user_registration_db\FAAI_Interactive_Expansion_Ideas.docx"
    doc.save(out_path)
    print("UPDATED_DOCX_SAVED:", out_path)

if __name__ == "__main__":
    build_unique_teaching_methods_docx()
