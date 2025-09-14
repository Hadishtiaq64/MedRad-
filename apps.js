 const menu = document.querySelector('#mobile-menu');
 const menuLinks = document.querySelector('.navbar__menu');

 menu.addEventListener('click', function() {
    menu.classList.toggle('is-active');
    menuLinks.classList.toggle('active');
 });

 // User's medication list
let medications = [];

// Tab switching functionality
function showTab(tabName) {
  // Hide all tabs
  document.querySelectorAll(".tab-content").forEach((tab) => {
    tab.classList.add("hidden");
  });

  // Remove active class from all buttons
  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.classList.remove("active");
  });

  // Show selected tab and activate button
  document.getElementById(tabName + "-tab").classList.remove("hidden");
  event.target.classList.add("active");
}

// Google Gemini API Configuration
const GEMINI_API_KEY = 'AIzaSyC9SL74T712S6ozUl83joNQZc1tSxoVH_A';
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent';

// Real Google Gemini API call for symptom analysis
async function analyzeSymptoms() {
  const symptoms = document.getElementById("symptoms").value;
  const severity = document.getElementById("severity").value;
  const duration = document.getElementById("duration").value;

  if (!symptoms.trim()) {
    alert("Please describe your symptoms first.");
    return;
  }

  // Show loading
  document.getElementById("loading").style.display = "block";
  document.getElementById("results").classList.add("hidden");

  try {
    // Create comprehensive prompt for Gemini
    const prompt = `As a medical AI assistant, analyze these symptoms and provide a structured response:

Symptoms: ${symptoms}
Severity: ${severity}
Duration: ${duration}

Please provide a JSON response with the following structure:
{
  "assessment": "Brief medical assessment and possible conditions",
  "severity_level": "low/medium/high/critical",
  "medications": [
    {
      "name": "Medication name",
      "dosage": "Recommended dosage",
      "note": "Important notes or warnings"
    }
  ],
  "procedures": [
    "Recommended self-care procedures"
  ],
  "needs_hospital": true/false,
  "urgency": "immediate/within_hours/within_days/routine",
  "warning_signs": [
    "Signs that require immediate medical attention"
  ]
}

IMPORTANT: This is for informational purposes only. Always consult a healthcare professional for proper diagnosis and treatment.`;

    const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: prompt
          }]
        }],
        generationConfig: {
          temperature: 0.1,
          topK: 32,
          topP: 1,
          maxOutputTokens: 2048,
        }
      })
    });

    if (!response.ok) {
      throw new Error(`API request failed: ${response.status}`);
    }

    const data = await response.json();
    
    if (!data.candidates || !data.candidates[0] || !data.candidates[0].content) {
      throw new Error('Invalid API response format');
    }

    const aiResponse = data.candidates[0].content.parts[0].text;
    
    // Parse the JSON response from Gemini
    let analysis;
    try {
      // Extract JSON from the response (Gemini might include extra text)
      const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        analysis = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('No JSON found in response');
      }
    } catch (parseError) {
      console.error('Failed to parse AI response:', parseError);
      // Fallback to mock analysis if parsing fails
      analysis = generateMockAnalysis(symptoms, severity, duration);
    }

    // Hide loading and display results
    document.getElementById("loading").style.display = "none";
    displayAnalysis(analysis);
    document.getElementById("results").classList.remove("hidden");

  } catch (error) {
    console.error('Error calling Gemini API:', error);
    
    // Hide loading
    document.getElementById("loading").style.display = "none";
    
    // Show error message
    alert(`AI Analysis temporarily unavailable. Please try again later.\nError: ${error.message}`);
    
    // Fallback to mock analysis
    const analysis = generateMockAnalysis(symptoms, severity, duration);
    displayAnalysis(analysis);
    document.getElementById("results").classList.remove("hidden");
  }
}

function generateMockAnalysis(symptoms, severity, duration) {
  const symptomsLower = symptoms.toLowerCase();
  let analysis = {
    assessment: "",
    medications: [],
    procedures: [],
    needsHospital: false,
  };

  // Simple keyword-based analysis (in real implementation, this would use Gemini API)
  if (
    symptomsLower.includes("headache") ||
    symptomsLower.includes("head pain")
  ) {
    analysis.assessment =
      "Based on your symptoms, you may be experiencing a tension headache or migraine.";
    analysis.medications = [
      {
        name: "Ibuprofen (Advil)",
        dosage: "200-400mg every 4-6 hours",
        note: "Anti-inflammatory pain reliever",
      },
      {
        name: "Acetaminophen (Tylenol)",
        dosage: "500-1000mg every 4-6 hours",
        note: "Pain reliever and fever reducer",
      },
    ];
    analysis.procedures = [
      "Rest in a quiet, dark room",
      "Apply cold or warm compress to head/neck",
      "Stay hydrated",
      "Practice relaxation techniques",
    ];
  } else if (
    symptomsLower.includes("fever") ||
    symptomsLower.includes("temperature")
  ) {
    analysis.assessment =
      "You appear to have a fever, which may indicate an infection or illness.";
    analysis.medications = [
      {
        name: "Acetaminophen (Tylenol)",
        dosage: "500-1000mg every 4-6 hours",
        note: "Fever reducer and pain reliever",
      },
      {
        name: "Ibuprofen (Advil)",
        dosage: "200-400mg every 4-6 hours",
        note: "Anti-inflammatory and fever reducer",
      },
    ];
    analysis.procedures = [
      "Monitor temperature regularly",
      "Increase fluid intake",
      "Get plenty of rest",
      "Use cool cloths on forehead",
    ];

    if (severity === "severe" || symptomsLower.includes("high fever")) {
      analysis.needsHospital = true;
    }
  } else if (
    symptomsLower.includes("nausea") ||
    symptomsLower.includes("stomach")
  ) {
    analysis.assessment =
      "Your symptoms suggest possible digestive issues or stomach upset.";
    analysis.medications = [
      {
        name: "Pepto-Bismol",
        dosage: "Follow package directions",
        note: "For upset stomach and nausea",
      },
      {
        name: "Dramamine",
        dosage: "1-2 tablets every 4-6 hours",
        note: "For motion sickness and nausea",
      },
    ];
    analysis.procedures = [
      "Eat bland foods (BRAT diet)",
      "Stay hydrated with small sips",
      "Avoid dairy and fatty foods",
      "Rest and avoid sudden movements",
    ];
  } else {
    analysis.assessment =
      "Based on your symptoms, here are some general recommendations.";
    analysis.medications = [
      {
        name: "Acetaminophen (Tylenol)",
        dosage: "500mg every 4-6 hours",
        note: "General pain relief",
      },
    ];
    analysis.procedures = [
      "Get adequate rest",
      "Stay hydrated",
      "Monitor symptoms",
      "Consult a healthcare provider if symptoms worsen",
    ];
  }

  // Check for severe symptoms
  if (
    severity === "severe" ||
    symptomsLower.includes("chest pain") ||
    symptomsLower.includes("difficulty breathing") ||
    symptomsLower.includes("severe pain")
  ) {
    analysis.needsHospital = true;
  }

  return analysis;
}

function displayAnalysis(analysis) {
  // Display assessment with enhanced formatting
  const severityClass = analysis.severity_level || 'medium';
  const urgencyClass = analysis.urgency || 'routine';
  
  document.getElementById("analysis-content").innerHTML = `
    <div class="analysis-result">
      <div class="severity-indicator ${severityClass}">
        <i class="fa-solid fa-exclamation-triangle"></i>
        <span>Severity: ${analysis.severity_level || 'Medium'}</span>
      </div>
      <div class="urgency-indicator ${urgencyClass}">
        <i class="fa-solid fa-clock"></i>
        <span>Urgency: ${analysis.urgency || 'Routine'}</span>
      </div>
      <p><strong>Assessment:</strong> ${analysis.assessment}</p>
      
      ${analysis.warning_signs && analysis.warning_signs.length > 0 ? `
        <div class="warning-signs">
          <h4><i class="fa-solid fa-exclamation-circle"></i> Warning Signs to Watch For:</h4>
          <ul>
            ${analysis.warning_signs.map(sign => `<li>${sign}</li>`).join('')}
          </ul>
        </div>
      ` : ''}
      
      <p><em>This is an AI-generated assessment and should not replace professional medical advice.</em></p>
    </div>
  `;

  // Display medications
  const otcList = document.getElementById("otc-list");
  otcList.innerHTML = "";
  if (analysis.medications && analysis.medications.length > 0) {
    analysis.medications.forEach((med) => {
      otcList.innerHTML += `
        <div class="med-item">
          <h4>${med.name}</h4>
          <p><strong>Dosage:</strong> ${med.dosage}</p>
          <p><strong>Note:</strong> ${med.note}</p>
        </div>
      `;
    });
  } else {
    otcList.innerHTML = '<p>No specific medications recommended. Consult your doctor.</p>';
  }

  // Display procedures
  const procedureList = document.getElementById("procedure-list");
  procedureList.innerHTML = "";
  if (analysis.procedures && analysis.procedures.length > 0) {
    analysis.procedures.forEach((procedure) => {
      procedureList.innerHTML += `
        <div class="procedure-item">
          <i class="fa-solid fa-check"></i> ${procedure}
        </div>
      `;
    });
  } else {
    procedureList.innerHTML = '<p>No specific procedures recommended.</p>';
  }

  // Show hospital finder if needed
  if (analysis.needsHospital || analysis.severity_level === 'critical' || analysis.urgency === 'immediate') {
    document.getElementById("hospital-section").classList.remove("hidden");
  } else {
    document.getElementById("hospital-section").classList.add("hidden");
  }
}

// Google Places API Configuration (using same API key for demo)
const PLACES_API_KEY = 'AIzaSyC9SL74T712S6ozUl83joNQZc1tSxoVH_A';

function findNearbyHospitals() {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      showHospitals,
      (error) => {
        alert("Unable to get your location. Please enable location services.");
        console.error("Geolocation error:", error);
        // Show mock hospitals as fallback
        showMockHospitals();
      }
    );
  } else {
    alert("Geolocation is not supported by this browser.");
    showMockHospitals();
  }
}

async function showHospitals(position) {
  const latitude = position.coords.latitude;
  const longitude = position.coords.longitude;

  const hospitalList = document.getElementById("hospital-list");
  hospitalList.innerHTML = `
    <div class="location-info">
      <p><i class="fa-solid fa-location-dot"></i> Your location: ${latitude.toFixed(4)}, ${longitude.toFixed(4)}</p>
      <div class="loading-hospitals">
        <i class="fa-solid fa-spinner fa-spin"></i>
        <span>Finding nearby hospitals...</span>
      </div>
    </div>
  `;

  try {
    // Use Google Places API to find hospitals
    const response = await fetch(
      `https://maps.googleapis.com/maps/api/place/nearbysearch/json?location=${latitude},${longitude}&radius=10000&type=hospital&key=${PLACES_API_KEY}`
    );

    if (!response.ok) {
      throw new Error(`Places API request failed: ${response.status}`);
    }

    const data = await response.json();
    
    if (data.results && data.results.length > 0) {
      displayRealHospitals(data.results, latitude, longitude);
    } else {
      throw new Error('No hospitals found');
    }

  } catch (error) {
    console.error('Error fetching hospitals:', error);
    // Fallback to mock hospitals
    showMockHospitals(latitude, longitude);
  }
}

function displayRealHospitals(hospitals, userLat, userLng) {
  const hospitalList = document.getElementById("hospital-list");
  
  // Clear loading message
  hospitalList.querySelector('.loading-hospitals').remove();
  
  hospitals.slice(0, 5).forEach((hospital) => {
    const distance = calculateDistance(
      userLat, userLng,
      hospital.geometry.location.lat,
      hospital.geometry.location.lng
    );

    const hospitalCard = document.createElement("div");
    hospitalCard.className = "hospital-card";
    hospitalCard.innerHTML = `
      <div class="hospital-header">
        <h4>${hospital.name}</h4>
        <span class="rating">⭐ ${hospital.rating || 'N/A'}</span>
      </div>
      <p><i class="fa-solid fa-map-marker-alt"></i> ${hospital.vicinity}</p>
      <p><i class="fa-solid fa-route"></i> ${distance.toFixed(1)} miles away</p>
      ${hospital.opening_hours ? `
        <p><i class="fa-solid fa-clock"></i> ${hospital.opening_hours.open_now ? 'Open Now' : 'Closed'}</p>
      ` : ''}
      <div class="hospital-actions">
        <button class="btn-primary" onclick="navigateToHospital('${hospital.name}', ${hospital.geometry.location.lat}, ${hospital.geometry.location.lng})">
          <i class="fa-solid fa-directions"></i> Get Directions
        </button>
        <button class="btn-secondary" onclick="callHospital('${hospital.name}')">
          <i class="fa-solid fa-phone"></i> Call
        </button>
      </div>
    `;
    hospitalList.appendChild(hospitalCard);
  });
}

function showMockHospitals(userLat = null, userLng = null) {
  const hospitalList = document.getElementById("hospital-list");
  
  // Clear loading message if exists
  const loadingEl = hospitalList.querySelector('.loading-hospitals');
  if (loadingEl) loadingEl.remove();

  // Mock hospital data
  const hospitals = [
    {
      name: "City General Hospital",
      address: "123 Medical Center Dr",
      distance: 2.3,
      phone: "(555) 123-4567",
      emergency: true,
      rating: 4.2
    },
    {
      name: "Regional Medical Center",
      address: "456 Health Ave",
      distance: 4.1,
      phone: "(555) 987-6543",
      emergency: true,
      rating: 4.5
    },
    {
      name: "Community Health Clinic",
      address: "789 Wellness St",
      distance: 1.8,
      phone: "(555) 456-7890",
      emergency: false,
      rating: 4.0
    },
  ];

  hospitals.forEach((hospital) => {
    const hospitalCard = document.createElement("div");
    hospitalCard.className = "hospital-card";
    hospitalCard.innerHTML = `
      <div class="hospital-header">
        <h4>${hospital.name}</h4>
        <div class="hospital-badges">
          <span class="rating">⭐ ${hospital.rating}</span>
          ${hospital.emergency ? '<span class="emergency-badge">Emergency</span>' : ''}
        </div>
      </div>
      <p><i class="fa-solid fa-map-marker-alt"></i> ${hospital.address}</p>
      <p><i class="fa-solid fa-route"></i> ${hospital.distance} miles away</p>
      <p><i class="fa-solid fa-phone"></i> ${hospital.phone}</p>
      <div class="hospital-actions">
        <button class="btn-primary" onclick="navigateToHospital('${hospital.name}', 0, 0)">
          <i class="fa-solid fa-directions"></i> Get Directions
        </button>
        <button class="btn-secondary" onclick="callHospital('${hospital.name}', '${hospital.phone}')">
          <i class="fa-solid fa-phone"></i> Call
        </button>
      </div>
    `;
    hospitalList.appendChild(hospitalCard);
  });
}

function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 3959; // Earth's radius in miles
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

function navigateToHospital(hospitalName, lat, lng) {
  if (lat && lng) {
    // Open Google Maps with directions
    const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
    window.open(mapsUrl, '_blank');
  } else {
    // Fallback to general search
    const searchUrl = `https://www.google.com/maps/search/${encodeURIComponent(hospitalName)}`;
    window.open(searchUrl, '_blank');
  }
}

function callHospital(hospitalName, phoneNumber = null) {
  if (phoneNumber) {
    // Direct call if phone number is available
    window.location.href = `tel:${phoneNumber}`;
  } else {
    // Show emergency numbers
    alert(`To call ${hospitalName}, please use:\n\nEmergency: 911\nNon-emergency: Check local directory or hospital website`);
  }
}

function addMedication() {
  const name = document.getElementById("med-name").value;
  const dosage = document.getElementById("med-dosage").value;
  const frequency = document.getElementById("med-frequency").value;
  const time = document.getElementById("med-time").value;

  if (!name || !dosage) {
    alert("Please fill in medication name and dosage.");
    return;
  }

  const medication = {
    id: Date.now(),
    name: name,
    dosage: dosage,
    frequency: frequency,
    time: time,
    nextDose: calculateNextDose(time, frequency),
  };

  medications.push(medication);
  updateMedicationSchedule();

  // Clear form
  document.getElementById("med-name").value = "";
  document.getElementById("med-dosage").value = "";
  document.getElementById("med-time").value = "08:00";

  alert("Medication added successfully!");
}

function calculateNextDose(startTime, frequency) {
  const now = new Date();
  const today = new Date();
  const [hours, minutes] = startTime.split(":");
  today.setHours(parseInt(hours), parseInt(minutes), 0, 0);

  let nextDose = new Date(today);

  // If the time has passed today, move to next dose
  if (nextDose <= now) {
    switch (frequency) {
      case "once":
        nextDose.setDate(nextDose.getDate() + 1);
        break;
      case "twice":
        nextDose.setHours(nextDose.getHours() + 12);
        break;
      case "thrice":
        nextDose.setHours(nextDose.getHours() + 8);
        break;
      case "four":
        nextDose.setHours(nextDose.getHours() + 6);
        break;
      default:
        nextDose.setDate(nextDose.getDate() + 1);
    }
  }

  return nextDose;
}

function updateMedicationSchedule() {
  const scheduleDiv = document.getElementById("med-schedule");

  if (medications.length === 0) {
    scheduleDiv.innerHTML = `
      <div class="med-card">
        <h4>No medications added yet</h4>
        <p>Add medications in the Medication Tracker tab to see your schedule here.</p>
      </div>
    `;
    return;
  }

  scheduleDiv.innerHTML = "";
  medications.forEach((med) => {
    const nextDoseString = med.nextDose.toLocaleString();
    scheduleDiv.innerHTML += `
      <div class="med-card">
        <h4>${med.name}</h4>
        <p><strong>Dosage:</strong> ${med.dosage}</p>
        <p><strong>Frequency:</strong> ${
          med.frequency.charAt(0).toUpperCase() + med.frequency.slice(1)
        } daily</p>
        <p class="next-dose"><strong>Next Dose:</strong> ${nextDoseString}</p>
        <button class="btn-primary" onclick="removeMedication(${
          med.id
        })" style="background: #ff6b6b; padding: 8px 16px; font-size: 14px;">
          Remove
        </button>
      </div>
    `;
  });
}

function removeMedication(id) {
  medications = medications.filter((med) => med.id !== id);
  updateMedicationSchedule();
}

// Initialize the page
document.addEventListener("DOMContentLoaded", function () {
  updateMedicationSchedule();
});