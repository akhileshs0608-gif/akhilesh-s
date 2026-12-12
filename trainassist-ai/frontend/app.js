// TrainAssistAI - Classy Booking Dashboard & Controller
let sessionId = "session_" + Math.random().toString(36).substring(2, 9);
let familyMembersList = [];
let selectedPassengers = [];
let currentTrain = null;
let currentClass = null;
let currentFarePerPerson = 0;
let pendingPaymentData = null;
let otpTimer = null;

// Initialize on Page Load
document.addEventListener("DOMContentLoaded", () => {
    initDefaultDate();
    loadFamilyMembers();
});

function initDefaultDate() {
    const dateInput = document.getElementById("journeyDate");
    if (dateInput) {
        const d = new Date();
        d.setDate(d.getDate() + 3);
        const yyyy = d.getFullYear();
        const mm = String(d.getMonth() + 1).padStart(2, '0');
        const dd = String(d.getDate()).padStart(2, '0');
        dateInput.value = `${yyyy}-${mm}-${dd}`;
    }
}

async function loadFamilyMembers() {
    try {
        const res = await fetch("/api/family_members");
        familyMembersList = await res.json();
        const badge = document.getElementById("navFamilyCount");
        if (badge) badge.textContent = familyMembersList.length;
    } catch (err) {
        console.error("Error loading family members:", err);
    }
}

function swapStations() {
    const fromInput = document.getElementById("fromCity");
    const toInput = document.getElementById("toCity");
    const temp = fromInput.value;
    fromInput.value = toInput.value;
    toInput.value = temp;
}

function quickFill(from, to) {
    document.getElementById("fromCity").value = from;
    document.getElementById("toCity").value = to;
    handleSearchSubmit(new Event("submit"));
}

// 1. Train Search Submission
async function handleSearchSubmit(e) {
    if (e && e.preventDefault) e.preventDefault();

    const fromCity = document.getElementById("fromCity").value.trim();
    const toCity = document.getElementById("toCity").value.trim();
    const date = document.getElementById("journeyDate").value;
    const travelClass = document.getElementById("travelClass").value;
    const quota = document.getElementById("quota").value;
    const searchBtn = document.getElementById("searchBtn");

    if (!fromCity || !toCity) {
        alert("Please enter both origin and destination cities.");
        return;
    }

    searchBtn.disabled = true;
    searchBtn.innerHTML = `<span>Searching Trains...</span>`;

    try {
        const response = await fetch("/api/search", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                from_city: fromCity,
                to_city: toCity,
                date: date,
                travel_class: travelClass,
                quota: quota,
                session_id: sessionId
            })
        });

        const data = await response.json();
        renderTrainResults(data.payload);
    } catch (err) {
        console.error("Error searching trains:", err);
        alert("Unable to fetch train schedules. Please make sure the server is active.");
    } finally {
        searchBtn.disabled = false;
        searchBtn.innerHTML = `<span>Search Trains</span><span class="arrow-svg">➔</span>`;
    }
}

// 2. Render Results
function renderTrainResults(payload) {
    const resultsSection = document.getElementById("resultsSection");
    const container = document.getElementById("trainsContainer");

    resultsSection.classList.remove("hidden");
    const trains = payload.trains || [];

    let html = `
        <div class="results-header-box">
            <div>
                <h3>🚆 ${payload.from_station.city} (${payload.from_station.code}) ➔ ${payload.to_station.city} (${payload.to_station.code})</h3>
                <span>Date: <strong>${payload.journey_date}</strong> • Quota: <strong>${payload.quota || 'GENERAL'}</strong></span>
            </div>
            <span style="font-weight: 800; color: #14325a; background: #e0f2fe; padding: 4px 12px; border-radius: 20px;">
                ${trains.length} Trains Found
            </span>
        </div>
    `;

    trains.forEach(t => {
        const sl = t.classes.SL;
        const ac3 = t.classes['3A'];

        html += `
            <div class="train-card-modern">
                <div class="train-meta-row">
                    <div>
                        <span class="train-tag-num">${t.train_number}</span>
                        <span class="train-tag-name">${t.train_name}</span>
                    </div>
                </div>

                <div class="schedule-banner">
                    <div class="sched-col">
                        <span class="sched-time">${t.departure_time}</span>
                        <span class="sched-stn">${t.from_station_name} (${t.from_station_code})</span>
                    </div>
                    <div class="sched-duration">
                        ⏳ ${t.duration}
                    </div>
                    <div class="sched-col">
                        <span class="sched-time">${t.arrival_time}</span>
                        <span class="sched-stn">${t.to_station_name} (${t.to_station_code})</span>
                    </div>
                </div>

                <!-- Comparative Classes Matrix -->
                <div class="comparative-classes">
                    <!-- Second Class Sleeper (SL) -->
                    <div class="class-card">
                        <div class="class-top-info">
                            <span class="class-label-name">Second Class Sleeper (SL)</span>
                            <span class="class-label-fare">₹${sl ? sl.fare : 'N/A'}</span>
                        </div>
                        <div class="badge-status ${sl && sl.status === 'AVAILABLE' ? 'available' : 'wl'}">
                            ${sl ? (sl.status === 'AVAILABLE' ? `AVAILABLE (${sl.seats} seats)` : `WL (${sl.seats})`) : 'Not Available'}
                        </div>
                        ${sl && sl.status === 'WL' ? `<div class="wl-estimate">📈 ${sl.wl_status_text}</div>` : ''}
                        <button class="btn-book-action" onclick="startBookingFlow('${t.train_number}', 'SL', ${sl ? sl.fare : 0}, '${t.train_name}')">
                            Book Sleeper (₹${sl ? sl.fare : 0})
                        </button>
                    </div>

                    <!-- 3-Tier AC (3A) -->
                    <div class="class-card">
                        <div class="class-top-info">
                            <span class="class-label-name">AC 3 Tier (3A)</span>
                            <span class="class-label-fare">₹${ac3 ? ac3.fare : 'N/A'}</span>
                        </div>
                        <div class="badge-status ${ac3 && ac3.status === 'AVAILABLE' ? 'available' : 'wl'}">
                            ${ac3 ? (ac3.status === 'AVAILABLE' ? `AVAILABLE (${ac3.seats} seats)` : `WL (${ac3.seats})`) : 'Not Available'}
                        </div>
                        ${ac3 && ac3.status === 'WL' ? `<div class="wl-estimate">📈 ${ac3.wl_status_text}</div>` : ''}
                        <button class="btn-book-action" onclick="startBookingFlow('${t.train_number}', '3A', ${ac3 ? ac3.fare : 0}, '${t.train_name}')">
                            Book 3-Tier AC (₹${ac3 ? ac3.fare : 0})
                        </button>
                    </div>
                </div>
            </div>
        `;
    });

    container.innerHTML = html;
    resultsSection.scrollIntoView({ behavior: 'smooth' });
}

// 3. Start Booking Flow & Family Passenger Checklist
async function startBookingFlow(trainNumber, travelClass, fare, trainName) {
    currentTrain = { number: trainNumber, name: trainName };
    currentClass = travelClass;
    currentFarePerPerson = fare;

    await loadFamilyMembers();

    // Default: Select first member (Self)
    selectedPassengers = familyMembersList.length > 0 ? [familyMembersList[0]] : [];

    renderFamilySelectionModal(1);
}

function renderFamilySelectionModal(targetCount = 1) {
    const modal = document.getElementById("appModal");
    const content = document.getElementById("modalContent");

    let countButtonsHtml = [1, 2, 3, 4, 5, 6].map(num => `
        <button type="button" class="pax-count-btn ${selectedPassengers.length === num ? 'active' : ''}" onclick="adjustPassengerCount(${num})">
            ${num}
        </button>
    `).join("");

    let checklistHtml = familyMembersList.map((m, idx) => {
        const isSelected = selectedPassengers.some(p => p.name === m.name);
        const bYearInfo = m.birth_year ? `Born ${m.birth_year} (${m.age} yrs)` : `${m.age} yrs`;
        return `
            <div class="family-member-item ${isSelected ? 'selected' : ''}" onclick="togglePassenger('${m.name}')">
                <input type="checkbox" class="family-checkbox" ${isSelected ? 'checked' : ''} onclick="event.stopPropagation(); togglePassenger('${m.name}')">
                <div class="member-primary-text">
                    <div>
                        <span class="member-name-tag">${m.name}</span>
                        <span class="member-relation-badge">${m.relation || 'Family'}</span>
                    </div>
                    <span class="member-sub-info">${bYearInfo}, ${m.gender} • Prefers ${m.berth_preference || 'Lower'} Berth</span>
                </div>
            </div>
        `;
    }).join("");

    const baseFare = currentFarePerPerson * selectedPassengers.length;
    const irctcFee = 17.70;
    const totalFare = baseFare > 0 ? baseFare + irctcFee : 0;

    content.innerHTML = `
        <div style="margin-bottom: 16px;">
            <div style="font-size: 11px; font-weight: 800; color: #15803d; text-transform: uppercase;">Step 1 of 2: Select Travelers</div>
            <h2 style="font-size: 22px; font-weight: 800; color: #14325a; margin-top: 2px;">Who is Traveling?</h2>
            <p style="font-size: 13px; color: #64748b;">Train: <strong>${currentTrain.number} - ${currentTrain.name} (${currentClass})</strong></p>
        </div>

        <div style="margin-bottom: 14px;">
            <label style="font-size: 12px; font-weight: 700; color: #475569;">Select Passenger Count (1 to 6):</label>
            <div class="pax-count-selector">
                ${countButtonsHtml}
            </div>
        </div>

        <div style="font-size: 12.5px; font-weight: 700; color: #14325a; margin-bottom: 8px;">
            Saved Family & Friends Master List:
        </div>

        <div class="family-checklist">
            ${checklistHtml}
        </div>

        <!-- Inline Add New Member -->
        <div class="add-member-accordion">
            <button type="button" class="toggle-add-btn" onclick="toggleAddMemberForm()">
                <span>➕</span> <span>Add New Member to List</span>
            </button>

            <div id="addMemberForm" class="hidden" style="margin-top: 12px;">
                <div style="display: grid; grid-template-columns: 2fr 1fr; gap: 8px; margin-bottom: 8px;">
                    <input type="text" id="newPaxName" placeholder="Full Name (as per Aadhaar)" style="padding: 8px; border: 1px solid #cbd5e1; border-radius: 6px; font-size: 13px;" required />
                    <input type="number" id="newPaxBirthYear" placeholder="Birth Year (e.g. 2005)" min="1920" max="2026" style="padding: 8px; border: 1px solid #cbd5e1; border-radius: 6px; font-size: 13px;" required />
                </div>
                <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 8px; margin-bottom: 10px;">
                    <select id="newPaxGender" style="padding: 8px; border: 1px solid #cbd5e1; border-radius: 6px; font-size: 12.5px;">
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Transgender">Transgender</option>
                    </select>
                    <select id="newPaxRelation" style="padding: 8px; border: 1px solid #cbd5e1; border-radius: 6px; font-size: 12.5px;">
                        <option value="Self">Self</option>
                        <option value="Father">Father</option>
                        <option value="Mother">Mother</option>
                        <option value="Son">Son</option>
                        <option value="Daughter">Daughter</option>
                        <option value="Spouse">Spouse</option>
                        <option value="Sister">Sister</option>
                        <option value="Brother">Brother</option>
                        <option value="Friend">Friend</option>
                    </select>
                    <select id="newPaxBerth" style="padding: 8px; border: 1px solid #cbd5e1; border-radius: 6px; font-size: 12.5px;">
                        <option value="Lower">Lower</option>
                        <option value="Middle">Middle</option>
                        <option value="Upper">Upper</option>
                        <option value="Side Lower">Side Lower</option>
                        <option value="Side Upper">Side Upper</option>
                    </select>
                </div>
                <button type="button" class="btn-book-action" style="width: 100%; padding: 8px;" onclick="saveNewFamilyMember()">
                    Save to Family List
                </button>
            </div>
        </div>

        <!-- Total & Auto-Payment CTA -->
        <div style="background: #f1f5f9; padding: 14px 18px; border-radius: 8px; margin: 18px 0; display: flex; justify-content: space-between; align-items: center;">
            <div>
                <span style="font-size: 12px; color: #64748b;">Selected Travelers:</span>
                <div style="font-size: 15px; font-weight: 800; color: #0f172a;">${selectedPassengers.length} Member(s)</div>
            </div>
            <div style="text-align: right;">
                <span style="font-size: 12px; color: #64748b;">Total with IRCTC Fee:</span>
                <div style="font-size: 18px; font-weight: 800; color: #14325a;">₹${totalFare.toFixed(2)}</div>
            </div>
        </div>

        <!-- Booking Action Triggers -->
        <div style="display: flex; flex-direction: column; gap: 10px; margin-top: 20px;">
            <button type="button" class="btn-verify-otp" style="background: linear-gradient(135deg, #ea580c, #c2410c); font-size: 15px; font-weight: 800; padding: 14px;" onclick="launchRealIRCTCBooking()">
                🚀 Launch Real IRCTC Booking (Chrome Copilot) ➔
            </button>
            <div style="font-size: 11.5px; color: #64748b; text-align: center; margin-top: -4px;">
                Opens official IRCTC in visible Chrome, auto-stages passengers & awaits your login/CAPTCHA.
            </div>

            <button type="button" class="btn-verify-otp" style="background: #1e3a8a; font-size: 13.5px; margin-top: 6px;" onclick="proceedToAutoPayment()">
                🧪 Run Safe Test Simulation (Instant Demo PDF) ➔
            </button>
        </div>

        <button type="button" class="btn-cancel-modal" onclick="closeModal()">
            Cancel
        </button>
    `;

    modal.classList.remove("hidden");
}

function togglePassenger(name) {
    const member = familyMembersList.find(m => m.name === name);
    if (!member) return;

    const existsIndex = selectedPassengers.findIndex(p => p.name === name);
    if (existsIndex > -1) {
        if (selectedPassengers.length > 1) {
            selectedPassengers.splice(existsIndex, 1);
        } else {
            alert("At least 1 passenger must be selected.");
            return;
        }
    } else {
        if (selectedPassengers.length < 6) {
            selectedPassengers.push(member);
        } else {
            alert("Maximum 6 passengers allowed per Indian Railways booking.");
            return;
        }
    }
    renderFamilySelectionModal(selectedPassengers.length);
}

function adjustPassengerCount(target) {
    if (target > familyMembersList.length) {
        alert(`You have ${familyMembersList.length} saved members. Please click '+ Add New Member' below to add more.`);
        target = familyMembersList.length;
    }
    selectedPassengers = familyMembersList.slice(0, target);
    renderFamilySelectionModal(target);
}

function toggleAddMemberForm() {
    const form = document.getElementById("addMemberForm");
    form.classList.toggle("hidden");
}

async function saveNewFamilyMember() {
    const name = document.getElementById("newPaxName").value.trim();
    const birthYearInput = document.getElementById("newPaxBirthYear").value.trim();
    const birthYear = parseInt(birthYearInput);
    const gender = document.getElementById("newPaxGender").value;
    const relation = document.getElementById("newPaxRelation").value;
    const berth = document.getElementById("newPaxBerth").value;

    if (!name || !birthYear || isNaN(birthYear) || birthYear < 1920 || birthYear > 2026) {
        alert("Please enter a valid Name and Birth Year (between 1920 and 2026).");
        return;
    }

    try {
        const res = await fetch("/api/family_members", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                name: name,
                birth_year: birthYear,
                gender: gender,
                relation: relation,
                berth_preference: berth
            })
        });
        const data = await res.json();
        familyMembersList = data.all_members;
        selectedPassengers.push(data.member);
        document.getElementById("navFamilyCount").textContent = familyMembersList.length;
        renderFamilySelectionModal(selectedPassengers.length);
    } catch (err) {
        console.error("Error adding family member:", err);
    }
}

// 4. Proceed to Autonomous Payment & Bank OTP Screen
async function proceedToAutoPayment() {
    if (selectedPassengers.length === 0) {
        alert("Please select at least 1 passenger.");
        return;
    }

    const content = document.getElementById("modalContent");
    content.innerHTML = `
        <div style="text-align: center; padding: 40px 20px;">
            <div style="font-size: 40px; margin-bottom: 12px;">⚡</div>
            <h3 style="color: #14325a; font-size: 19px; font-weight: 800;">AI Auto-Checkout in Progress...</h3>
            <p style="color: #64748b; font-size: 13.5px; margin-top: 6px;">
                TrainAssistAI is navigating IRCTC and requesting Bank 2FA Authorization...
            </p>
        </div>
    `;

    try {
        const res = await fetch("/api/initiate_auto_payment", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                train_number: currentTrain.number,
                travel_class: currentClass,
                passengers: selectedPassengers,
                session_id: sessionId
            })
        });

        pendingPaymentData = await res.json();
        renderBankOtpScreen(pendingPaymentData);
    } catch (err) {
        console.error("Error initiating payment:", err);
        alert("Failed to initiate bank payment. Please retry.");
    }
}

// 5. Render Bank 2FA OTP Modal
function renderBankOtpScreen(data) {
    const content = document.getElementById("modalContent");

    content.innerHTML = `
        <div class="bank-security-screen">
            <span class="bank-shield-icon">🔐</span>
            <div style="font-size: 11px; font-weight: 800; color: #15803d; text-transform: uppercase;">Step 2 of 2: Security Verification</div>
            <h2 class="security-headline">Bank 2-Factor Authentication</h2>
            
            <p class="security-desc">
                TrainAssistAI has authorized <strong>IRCTC Railway Booking</strong> for <strong>${data.passenger_count} passenger(s)</strong>.
                Enter the 6-digit security OTP sent to your registered mobile <strong>${data.masked_phone || '+91 90••••9096'}</strong>.
            </p>

            <div class="otp-amount-pill">Amount: ₹${data.amount.toFixed(2)}</div>

            <!-- 6 Digit OTP Inputs -->
            <div class="otp-inputs-wrapper">
                <input type="text" maxlength="1" class="otp-digit" id="d1" oninput="handleOtpInput(this, 'd2')" autofocus />
                <input type="text" maxlength="1" class="otp-digit" id="d2" oninput="handleOtpInput(this, 'd3')" onkeydown="handleOtpBackspace(event, 'd1')" />
                <input type="text" maxlength="1" class="otp-digit" id="d3" oninput="handleOtpInput(this, 'd4')" onkeydown="handleOtpBackspace(event, 'd2')" />
                <input type="text" maxlength="1" class="otp-digit" id="d4" oninput="handleOtpInput(this, 'd5')" onkeydown="handleOtpBackspace(event, 'd3')" />
                <input type="text" maxlength="1" class="otp-digit" id="d5" oninput="handleOtpInput(this, 'd6')" onkeydown="handleOtpBackspace(event, 'd4')" />
                <input type="text" maxlength="1" class="otp-digit" id="d6" oninput="handleOtpInput(this, null)" onkeydown="handleOtpBackspace(event, 'd5')" />
            </div>

            <div class="otp-actions-bar">
                <span id="otpCountdown">⏳ OTP valid for: 01:00</span>
                <button type="button" class="autofill-otp-chip" onclick="autofillDemoOtp('${data.demo_otp}')">
                    ⚡ Auto-Fill Demo OTP (${data.demo_otp})
                </button>
            </div>

            <button type="button" class="btn-verify-otp" onclick="submitOtpVerification()">
                ✅ Verify OTP &amp; Issue Confirmed Ticket ➔
            </button>

            <button type="button" class="btn-cancel-modal" onclick="closeModal()">
                Cancel Booking
            </button>
        </div>
    `;

    startOtpCountdown();
}

function handleOtpInput(current, nextId) {
    if (current.value.length >= 1 && nextId) {
        document.getElementById(nextId).focus();
    }
}

function handleOtpBackspace(e, prevId) {
    if (e.key === "Backspace" && e.target.value === "" && prevId) {
        document.getElementById(prevId).focus();
    }
}

function autofillDemoOtp(code) {
    for (let i = 0; i < 6; i++) {
        const el = document.getElementById(`d${i+1}`);
        if (el) el.value = code[i] || '';
    }
}

function startOtpCountdown() {
    let timeLeft = 60;
    if (otpTimer) clearInterval(otpTimer);
    otpTimer = setInterval(() => {
        timeLeft--;
        const elem = document.getElementById("otpCountdown");
        if (elem) {
            elem.textContent = `⏳ OTP valid for: 00:${timeLeft < 10 ? '0' : ''}${timeLeft}`;
        }
        if (timeLeft <= 0) {
            clearInterval(otpTimer);
            if (elem) elem.textContent = "⚠️ OTP Expired. Click Resend.";
        }
    }, 1000);
}

// 6. Verify OTP and Issue Ticket
async function submitOtpVerification() {
    let enteredOtp = "";
    for (let i = 1; i <= 6; i++) {
        enteredOtp += document.getElementById(`d${i}`).value.trim();
    }

    if (enteredOtp.length < 6) {
        alert("Please enter the complete 6-digit OTP.");
        return;
    }

    const content = document.getElementById("modalContent");
    content.innerHTML = `
        <div style="text-align: center; padding: 40px 20px;">
            <div style="font-size: 38px; margin-bottom: 12px;">🔄</div>
            <h3 style="color: #14325a; font-size: 19px; font-weight: 800;">Verifying OTP with Bank...</h3>
            <p style="color: #64748b; font-size: 13.5px; margin-top: 6px;">
                Allocating berths and generating official Indian Railways E-Ticket...
            </p>
        </div>
    `;

    try {
        const res = await fetch("/api/verify_payment_otp", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                otp: enteredOtp,
                session_id: sessionId
            })
        });

        if (!res.ok) {
            const errData = await res.json();
            alert(errData.detail || "Invalid OTP");
            renderBankOtpScreen(pendingPaymentData);
            return;
        }

        const data = await res.json();
        renderConfirmedTicket(data.payload);
    } catch (err) {
        console.error("Error verifying OTP:", err);
        alert("Payment verification error.");
    }
}

// 7. Confirmed Ticket Presentation
function renderConfirmedTicket(payload) {
    if (otpTimer) clearInterval(otpTimer);
    const content = document.getElementById("modalContent");
    const ticket = payload.ticket;
    const paxList = ticket.passengers || [];

    let paxItemsHtml = paxList.map(p => `
        <div style="display: flex; justify-content: space-between; padding: 6px 0; border-bottom: 1px dashed #e2e8f0;">
            <span><strong>${p.name}</strong> (${p.age} yrs, ${p.gender})</span>
            <span style="color: #15803d; font-weight: 700;">Coach <strong>${p.coach}</strong>, Seat <strong>${p.seat_number}</strong> (${p.berth_type})</span>
        </div>
    `).join("");

    content.innerHTML = `
        <div>
            <div class="ticket-celebration-head">
                <div>
                    <span style="font-size: 11px; font-weight: 800; color: #15803d; text-transform: uppercase;">● BOOKING CONFIRMED (CNF)</span>
                    <div class="pnr-giant">${ticket.pnr}</div>
                </div>
                <div style="text-align: right;">
                    <span style="font-size: 12px; color: #64748b;">Journey Date:</span>
                    <div style="font-size: 14px; font-weight: 800; color: #14325a;">${ticket.journey_date}</div>
                </div>
            </div>

            <div style="font-size: 16px; font-weight: 800; color: #14325a; margin-bottom: 4px;">
                ${ticket.train_number} - ${ticket.train_name}
            </div>
            <div style="font-size: 13px; color: #475569; margin-bottom: 14px;">
                ${ticket.from_station} (${ticket.departure_time}) ➔ ${ticket.to_station} (${ticket.arrival_time})
            </div>

            <div class="pax-seat-list">
                <div style="font-size: 12px; font-weight: 700; color: #475569; margin-bottom: 6px; text-transform: uppercase;">
                    Allocated Coach &amp; Berths:
                </div>
                ${paxItemsHtml}
            </div>

            <div style="font-size: 12.5px; color: #475569; background: #ecfdf5; padding: 8px 12px; border-radius: 6px; border: 1px solid #a7f3d0;">
                🛡️ Paid with verified Bank 2FA OTP • Transaction ID: <strong>IRCTC${Math.floor(Math.random()*89999999+10000000)}</strong>
            </div>

            <div class="ticket-cta-group">
                <a href="${payload.download_url}" target="_blank" class="btn-dl-pdf">
                    📥 Download Official PDF Ticket
                </a>
                <a href="${payload.whatsapp_url}" target="_blank" class="btn-wa-share">
                    💬 Share on WhatsApp
                </a>
            </div>

            <button type="button" class="btn-cancel-modal" onclick="closeModal()">
                🔄 Book Another Ticket
            </button>
        </div>
    `;
}

// 8. Navbar Family Manager Modal
async function openFamilyManagerModal() {
    await loadFamilyMembers();
    const modal = document.getElementById("appModal");
    const content = document.getElementById("modalContent");

    let listHtml = familyMembersList.map(m => {
        const bYearInfo = m.birth_year ? `Born ${m.birth_year} (${m.age} yrs)` : `${m.age} yrs`;
        return `
            <div style="display: flex; justify-content: space-between; align-items: center; padding: 12px 14px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; margin-bottom: 8px;">
                <div>
                    <strong>${m.name}</strong> <span style="font-size: 11px; background: #dbeafe; color: #1e40af; padding: 2px 8px; border-radius: 10px; font-weight: 700;">${m.relation || 'Family'}</span>
                    <div style="font-size: 12px; color: #64748b; margin-top: 2px;">${bYearInfo}, ${m.gender} • Prefers ${m.berth_preference || 'Lower'} Berth</div>
                </div>
                <div style="display: flex; align-items: center; gap: 8px;">
                    <span style="font-size: 12px; color: #15803d; font-weight: 700;">✓ Saved</span>
                    <button type="button" onclick="deleteFamilyMember('${m.id || m.name}')" title="Remove Member" style="background: none; border: 1px solid #fecaca; border-radius: 6px; padding: 4px 8px; color: #dc2626; cursor: pointer; font-size: 13px;">
                        🗑️
                    </button>
                </div>
            </div>
        `;
    }).join("");

    content.innerHTML = `
        <div>
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
                <h3 style="font-size: 20px; font-weight: 800; color: #14325a;">👥 Family Master Passenger List</h3>
                <span style="font-size: 12px; color: #64748b;">Total: ${familyMembersList.length}</span>
            </div>
            <p style="font-size: 13px; color: #64748b; margin-bottom: 16px;">
                Members saved here can be selected with 1-click while booking, without re-typing their details every time.
            </p>

            <div style="max-height: 280px; overflow-y: auto; margin-bottom: 16px;">
                ${listHtml}
            </div>

            <button type="button" class="btn-verify-otp" style="background: var(--brand-blue); padding: 10px;" onclick="closeModal()">
                Done
            </button>
        </div>
    `;

    modal.classList.remove("hidden");
}

async function deleteFamilyMember(memberId) {
    if (!confirm("Are you sure you want to remove this family member?")) return;
    try {
        const res = await fetch(`/api/family_members/${memberId}`, { method: "DELETE" });
        const data = await res.json();
        familyMembersList = data.all_members;
        const badge = document.getElementById("navFamilyCount");
        if (badge) badge.textContent = familyMembersList.length;
        openFamilyManagerModal();
    } catch (err) {
        console.error("Error deleting family member:", err);
    }
}

let copilotPollingInterval = null;

async function launchRealIRCTCBooking() {
    if (selectedPassengers.length === 0) {
        alert("Please select at least 1 passenger.");
        return;
    }

    const content = document.getElementById("modalContent");
    const paxSummary = selectedPassengers.map(p => `${p.name} (${p.age} yrs, ${p.berth_preference || 'Lower'})`).join(", ");

    content.innerHTML = `
        <div style="text-align: center; padding: 25px 15px;">
            <div style="font-size: 44px; margin-bottom: 8px;">🚀</div>
            <div style="font-size: 11px; font-weight: 800; color: #ea580c; text-transform: uppercase; letter-spacing: 0.5px;">Real-World IRCTC Booking</div>
            <h3 style="color: #14325a; font-size: 20px; font-weight: 800; margin: 6px 0;">Launching Visible Chrome Copilot...</h3>
            <p style="color: #64748b; font-size: 13px; line-height: 1.5; max-width: 480px; margin: 0 auto 16px;">
                TrainAssistAI is launching an automated Chrome browser on your screen to connect directly with <strong>irctc.co.in</strong>.
            </p>

            <div style="background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 8px; padding: 12px 16px; text-align: left; font-size: 12.5px; margin-bottom: 16px;">
                <div style="margin-bottom: 4px;"><strong>🚆 Train:</strong> ${currentTrain.number} - ${currentTrain.name} (${currentClass})</div>
                <div style="margin-bottom: 4px;"><strong>👥 Travelers:</strong> ${paxSummary}</div>
                <div><strong>📱 Registered Mobile:</strong> 9043579096</div>
            </div>

            <div id="copilotLogBox" style="background: #0f172a; color: #38bdf8; font-family: Consolas, monospace; font-size: 12px; padding: 12px; border-radius: 6px; text-align: left; max-height: 140px; overflow-y: auto; margin-bottom: 16px; line-height: 1.6;">
                <div>> Initializing Playwright Chromium automation engine...</div>
                <div>> Auto-filling station route and passenger details...</div>
            </div>

            <div style="background: #fef3c7; border: 1px solid #fde047; padding: 12px 16px; border-radius: 6px; font-size: 12px; color: #92400e; margin-bottom: 16px; text-align: left;">
                🛡️ <strong>On the Live Chrome window opening on your screen:</strong>
                <ol style="margin: 6px 0 0 16px; padding: 0; line-height: 1.5;">
                    <li>Log into your IRCTC account with your username & password.</li>
                    <li>Enter the visual security CAPTCHA.</li>
                    <li>Verify passenger berths and complete payment (UPI, Netbanking, or Card).</li>
                </ol>
            </div>

            <button type="button" class="btn-cancel-modal" onclick="closeModal()">
                Close HUD
            </button>
        </div>
    `;

    try {
        const res = await fetch("/api/launch_real_booking", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                train_number: currentTrain.number,
                travel_class: currentClass,
                passengers: selectedPassengers,
                mobile: "9043579096",
                session_id: sessionId
            })
        });

        const data = await res.json();
        pollCopilotStatus();
    } catch (err) {
        console.error("Error launching real booking:", err);
        alert("Failed to launch real IRCTC browser. Please make sure the server is active.");
    }
}

function pollCopilotStatus() {
    if (copilotPollingInterval) clearInterval(copilotPollingInterval);
    copilotPollingInterval = setInterval(async () => {
        try {
            const res = await fetch(`/api/copilot_status?session_id=${sessionId}`);
            const data = await res.json();
            const logBox = document.getElementById("copilotLogBox");
            if (logBox && data.logs && data.logs.length > 0) {
                logBox.innerHTML = data.logs.map(l => `<div>> ${l}</div>`).join("");
                logBox.scrollTop = logBox.scrollHeight;
            }
            if (!data.active && data.status === "COMPLETED") {
                clearInterval(copilotPollingInterval);
            }
        } catch (e) {
            console.error("Status poll error:", e);
        }
    }, 2000);
}

function closeModal() {
    const modal = document.getElementById("appModal");
    modal.classList.add("hidden");
    if (otpTimer) clearInterval(otpTimer);
    if (copilotPollingInterval) clearInterval(copilotPollingInterval);
}


