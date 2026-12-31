(() => {
  const AM = {
    // Shared
    Home: "መነሻ",
    "Open kiosk": "ኪዮስክ ክፈት",
    "Log out": "ውጣ",
    "Back to Home": "ወደ መነሻ ተመለስ",
    Kiosk: "ኪዮስክ",
    Dashboard: "ዳሽቦርድ",
    Login: "መግቢያ",
    "Login | Enate": "መግቢያ | Enate",
    "Kiosk | Enate": "ኪዮስክ | Enate",
    "How it works": "እንዴት እንደሚሠራ",
    Monitoring: "ክትትል",
    About: "ስለ እኛ",
    "Doctor dashboard": "የሐኪም ዳሽቦርድ",
    "Enate home": "Enate መነሻ",
    "Toggle navigation": "ማውጫ ክፈት/ዝጋ",
    "Main navigation": "ዋና ማውጫ",
    "Educational project prototype": "የትምህርት ፕሮጀክት ሙከራ",
    "Enate · IETP Group 93 · AASTU": "Enate · IETP ቡድን 93 · AASTU",
    "Enate · IETP Group 93": "Enate · IETP ቡድን 93",
    // home page
    "Enate | Maternal monitoring, closer to you": "Enate | የእናቶች ክትትል፣ በአቅራቢያዎ",
    "Maternal monitoring, closer to home": "የእናቶች ክትትል፣ በሰፈርዎ",
    "Pregnancy monitoring,": "የእርግዝና ክትትል፣",
    "near your community.": "በማኅበረሰብዎ አቅራቢያ።",
    "Enate connects community kiosk stations with care teams. Mothers can record selected measurements at a kiosk, and care teams can review submitted readings and their history.":
      "Enate የማኅበረሰብ ኪዮስክ ጣቢያዎችን ከጤና ባለሙያዎች ጋር ያገናኛል። እናቶች በኪዮስክ የተወሰኑ መለኪያዎችን ይመዘግባሉ፤ የጤና ባለሙያዎች ደግሞ የተላኩትን ውጤቶችና ታሪካቸውን ያያሉ።",
    "Explore how it works": "እንዴት እንደሚሠራ ይመልከቱ",
    "Start a kiosk check": "የኪዮስክ ምርመራ ጀምር",
    "Open doctor dashboard": "የሐኪም ዳሽቦርድ ክፈት",
    "Designed around mothers, families and community care":
      "እናቶችን፣ ቤተሰቦችንና የማኅበረሰብ እንክብካቤን ማዕከል ያደረገ",
    "Illustration of an expectant mother": "የነፍሰ ጡር እናት ሥዕል",
    "Mother-centred care": "እናትን ማዕከል ያደረገ እንክብካቤ",
    "Closer to your community": "ለማኅበረሰብዎ ቅርብ",
    "Connected monitoring": "የተገናኘ ክትትል",
    "Readings shared with the care team": "ውጤቶች ለጤና ቡድኑ ይደርሳሉ",
    "Platform principles": "የሥርዓቱ መርሆች",
    Accessible: "ተደራሽ",
    "Community-based kiosk stations": "በማኅበረሰብ ውስጥ ያሉ ኪዮስኮች",
    Connected: "የተገናኘ",
    "Readings sent to the care team": "ውጤቶች ወደ ጤና ቡድኑ ይላካሉ",
    Consistent: "ቀጣይነት ያለው",
    "Patient history linked to one record": "የታካሚ ታሪክ በአንድ መዝገብ ይያዛል",
    "Kiosk monitoring": "የኪዮስክ ክትትል",
    "Four measurements.": "አራት መለኪያዎች።",
    "One connected record.": "አንድ የተገናኘ መዝገብ።",
    "The kiosk collects selected measurements and sends them to the server, where they are stored against the mother's existing patient record.":
      "ኪዮስኩ መለኪያዎቹን ሰብስቦ ወደ ሰርቨር ይልካል፤ በእናትየው የታካሚ መዝገብ ውስጥም ይቀመጣሉ።",
    "Heart rate and blood oxygen (SpO₂)": "የልብ ምትና የደም ኦክስጅን (SpO₂)",
    "One fingertip sensor reads both. They are saved with the measurement time and patient record.":
      "አንድ የጣት ጫፍ ሴንሰር ሁለቱንም ይለካል። ከተለኩበት ሰዓትና ከታካሚው መዝገብ ጋር ይቀመጣሉ።",
    Temperature: "የሙቀት መጠን",
    "A temperature probe takes a reading at the kiosk, so the care team can watch for a possible fever.":
      "የሙቀት መለኪያው በኪዮስኩ ይለካል፤ የጤና ቡድኑም ትኩሳት መኖሩን ይከታተላል።",
    "Baby movement": "የሕፃኑ እንቅስቃሴ",
    "The mother records the baby's movements for the relevant monitoring period. The doctor can review previous entries.":
      "እናትየው በክትትል ጊዜው የቆጠረችውን የሕፃኑን እንቅስቃሴ ትመዘግባለች። ሐኪሙ የቀድሞ መረጃዎችን ማየት ይችላል።",
    "Clinical safety:": "የሕክምና ደህንነት፦",
    "These measurements and any alert thresholds must be validated for the intended clinical workflow by qualified healthcare professionals. The website is not a diagnostic tool or emergency service.":
      "እነዚህ መለኪያዎችና የማስጠንቀቂያ ገደቦች ብቁ በሆኑ የጤና ባለሙያዎች መረጋገጥ አለባቸው። ድረ-ገጹ የምርመራ መሣሪያ ወይም የድንገተኛ አገልግሎት አይደለም።",
    "From kiosk to care team.": "ከኪዮስክ ወደ ጤና ቡድን።",
    "Each new mother is registered once. Future kiosk visits use the same patient ID, building a continuous reading history instead of duplicate patient records.":
      "እያንዳንዷ አዲስ እናት አንድ ጊዜ ትመዘገባለች። ቀጣይ ጉብኝቶች ተመሳሳይ መለያ ቁጥር ስለሚጠቀሙ መዝገብ ሳይደጋገም ታሪኳ ይቀጥላል።",
    "Register or identify": "መመዝገብ ወይም መለየት",
    "The kiosk finds the existing patient or creates a new patient record.":
      "ኪዮስኩ ያለውን ታካሚ ይፈልጋል ወይም አዲስ መዝገብ ይከፍታል።",
    "Take measurements": "መለኪያ መውሰድ",
    "Heart rate, SpO₂, temperature and baby movement are recorded and submitted.":
      "የልብ ምት፣ SpO₂፣ ሙቀትና የሕፃኑ እንቅስቃሴ ተመዝግበው ይላካሉ።",
    "Review readings": "ውጤቶችን መገምገም",
    "Doctors log in to see the latest readings, history and alerts.":
      "ሐኪሞች ገብተው የቅርብ ጊዜ ውጤቶችን፣ ታሪክንና ማስጠንቀቂያዎችን ያያሉ።",
    "About the project": "ስለ ፕሮጀክቱ",
    "Enate — IETP Group 93.": "Enate — IETP ቡድን 93።",
    "Developed as an Integrated Engineering Team Project at Addis Ababa Science and Technology University, Enate explores a modular maternal-monitoring kiosk connected to the care team.":
      "Enate በአዲስ አበባ ሳይንስና ቴክኖሎጂ ዩኒቨርሲቲ የተቀናጀ የምህንድስና ቡድን ፕሮጀክት ሆኖ የተሠራ ሲሆን፣ ከጤና ቡድኑ ጋር የተገናኘ የእናቶች ክትትል ኪዮስክን ይዳስሳል።",
    // login and kiosk
    "Doctor ID": "የሐኪም መለያ ቁጥር",
    Password: "የይለፍ ቃል",
    "Log in": "ግባ",
    "Start a check": "ምርመራ ጀምር",
    "Patient ID": "የታካሚ መለያ ቁጥር",
    "Full name": "ሙሉ ስም",
    Age: "ዕድሜ",
    "Pregnancy week": "የእርግዝና ሳምንት",
    "Phone (optional)": "ስልክ (ካለ)",
    "Start check": "ምርመራ ጀምር",
    "Heart rate": "የልብ ምት",
    "Baby movement count (leave empty if not counted)":
      "የተቆጠረ የሕፃኑ እንቅስቃሴ (ካልቆጠሩ ባዶ ይተዉት)",
    "The baby is moving less than usual": "የሕፃኑ እንቅስቃሴ ከወትሮው ቀንሷል",
    "Write how you are feeling (optional)": "የሚሰማዎትን ይጻፉ (ካለ)",
    "Write here in your own words": "በራስዎ አባባል እዚህ ይጻፉ",
    "If you have bleeding, severe pain, a bad headache or trouble breathing, tell a nurse now. Do not wait.":
      "ደም መፍሰስ፣ ከባድ ህመም፣ ኃይለኛ ራስ ምታት ወይም የመተንፈስ ችግር ካለብዎ አሁኑኑ ለነርስ ይንገሩ። አይጠብቁ።",
    "Save reading": "ውጤቱን አስቀምጥ",
    "Finish / next patient": "ጨርስ / ቀጣይ ታካሚ",
    "Headache, blurred vision, bleeding, pain, fever or less baby movement: get care now, whatever this screen shows. Blood pressure is not measured here.":
      "ራስ ምታት፣ ብዥታ፣ ደም መፍሰስ፣ ህመም፣ ትኩሳት ወይም የሕፃኑ እንቅስቃሴ መቀነስ ካለ፣ ስክሪኑ ምንም ቢያሳይ አሁኑኑ ሕክምና ያግኙ። የደም ግፊት እዚህ አይለካም።",
    // danger signs
    "Danger signs: tell a nurse immediately": "አደገኛ ምልክቶች፦ ወዲያውኑ ለነርስ ይንገሩ",
    "Severe headache that does not go away": "የማይጠፋ ከባድ ራስ ምታት",
    "Dizziness or fainting": "ማዞር ወይም ራስን መሳት",
    "Blurred vision or other changes in sight": "የዓይን ብዥታ ወይም የእይታ ለውጥ",
    "Fever (38 °C or higher)": "ትኩሳት (38 °C ወይም ከዚያ በላይ)",
    "Difficulty breathing": "ለመተንፈስ መቸገር",
    "Chest pain or a racing heart": "የደረት ህመም ወይም ፈጣን የልብ ምት",
    "Severe belly pain": "ከባድ የሆድ ህመም",
    "Severe nausea and vomiting": "ከባድ ማቅለሽለሽና ማስታወክ",
    "The baby is moving less or has stopped moving": "የሕፃኑ እንቅስቃሴ መቀነስ ወይም መቆም",
    "Bleeding or fluid leaking from the vagina": "ከብልት ደም መፍሰስ ወይም ፈሳሽ መውጣት",
    "Heavy swelling of the face or hands": "የፊት ወይም የእጅ ከፍተኛ እብጠት",
    "Swelling, redness or pain in a leg": "የእግር እብጠት፣ መቅላት ወይም ህመም",
    "Fits (convulsions)": "ማንቀጥቀጥ (መንዘፍዘፍ)",
    "Extreme tiredness": "ከፍተኛ ድካም",
    "Thoughts of harming yourself or the baby": "ራስን ወይም ሕፃኑን የመጉዳት ሐሳብ",
    // kiosk messages
    "Rest a finger on the sensor, place the probe in the armpit and keep still.":
      "ጣትዎን ሴንሰሩ ላይ ያሳርፉ፣ የሙቀት መለኪያውን ብብትዎ ውስጥ ያድርጉና ሳይንቀሳቀሱ ይቆዩ።",
    "Saved. Please see a nurse or midwife NOW.":
      "ተቀምጧል። እባክዎ አሁኑኑ ነርስ ወይም አዋላጅ ያግኙ።",
    "Saved. Please ask a nurse or midwife to check you today.":
      "ተቀምጧል። እባክዎ ዛሬ በነርስ ወይም በአዋላጅ ይታዩ።",
    "Saved. If you feel unwell or worried, see a nurse or midwife.":
      "ተቀምጧል። ህመም ወይም ጭንቀት ከተሰማዎ ነርስ ወይም አዋላጅ ያግኙ።",
    // server messages
    "Please log in": "እባክዎ ይግቡ",
    "Incorrect Doctor ID or password": "የሐኪም መለያ ቁጥር ወይም የይለፍ ቃል ትክክል አይደለም",
    "Login failed": "መግባት አልተቻለም",
    "Server error": "የሰርቨር ስህተት",
    "patient_code and full_name are required": "የታካሚ መለያ ቁጥርና ሙሉ ስም ያስፈልጋሉ",
    "Check the age (10-60) and pregnancy week (1-45)":
      "ዕድሜ (10-60) እና የእርግዝና ሳምንት (1-45) ያረጋግጡ",
    "This patient ID belongs to a different name. Check the ID and name.":
      "ይህ መለያ ቁጥር የሌላ ስም ነው። ቁጥሩንና ስሙን ያረጋግጡ።",
    "No heart rate and SpO2 from the sensors yet":
      "ከሴንሰሮቹ የልብ ምትና SpO2 ገና አልደረሰም",
    "Invalid baby movement count or temperature":
      "የእንቅስቃሴ ቆጠራው ወይም ሙቀቱ ትክክል አይደለም",
    "Patient not found": "ታካሚው አልተገኘም",
    // dashboard
    "Doctor dashboard | Enate": "የሐኪም ዳሽቦርድ | Enate",
    "ENATE · CLINICIAN VIEW": "ENATE · የባለሙያ ገጽ",
    "Maternal monitoring": "የእናቶች ክትትል",
    "Review kiosk readings, patient history and readings requiring clinical attention.":
      "የኪዮስክ ውጤቶችን፣ የታካሚ ታሪክንና የሕክምና ትኩረት የሚሹ ውጤቶችን ይገምግሙ።",
    "Connecting…": "በመገናኘት ላይ…",
    "Dashboard summary": "የዳሽቦርድ ማጠቃለያ",
    "Registered patients": "የተመዘገቡ ታካሚዎች",
    "Patient records": "የታካሚ መዝገቦች",
    "Recent readings": "የቅርብ ውጤቶች",
    "Readings in the latest response": "በቅርብ የተገኙ ውጤቶች",
    "Needs review": "ግምገማ የሚሹ",
    "Open alerts": "ያልታዩ ማስጠንቀቂያዎች",
    "Urgent alerts": "አስቸኳይ ማስጠንቀቂያዎች",
    "Require prompt review": "ፈጣን ግምገማ ይሻሉ",
    "Active alerts": "ንቁ ማስጠንቀቂያዎች",
    "Review these alerts using your clinical procedures.":
      "እነዚህን ማስጠንቀቂያዎች በሕክምና አሠራርዎ መሠረት ይገምግሙ።",
    "Loading alerts…": "ማስጠንቀቂያዎች በመጫን ላይ…",
    "No open alerts.": "ያልታየ ማስጠንቀቂያ የለም።",
    "Mark reviewed": "ታይቷል በል",
    Patients: "ታካሚዎች",
    "Select a patient to review their latest readings and history.":
      "የቅርብ ውጤትና ታሪክ ለማየት ታካሚ ይምረጡ።",
    "Search name or patient ID…": "በስም ወይም በመለያ ቁጥር ይፈልጉ…",
    "Search patients": "ታካሚ ፈልግ",
    "Filter patients by status": "በሁኔታ ለይ",
    "All statuses": "ሁሉም ሁኔታዎች",
    Normal: "መደበኛ",
    "Needs attention": "ትኩረት ይሻል",
    Urgent: "አስቸኳይ",
    "No readings": "ውጤት የለም",
    "No readings yet": "ገና ውጤት የለም",
    "No readings yet.": "ገና ውጤት የለም።",
    "Loading patients…": "ታካሚዎች በመጫን ላይ…",
    "No patients found.": "ታካሚ አልተገኘም።",
    "Select a patient": "ታካሚ ይምረጡ",
    "Patient details, latest kiosk measurements and previous readings will appear here.":
      "የታካሚ ዝርዝር፣ የቅርብና የቀድሞ ውጤቶች እዚህ ይታያሉ።",
    "Prototype notice:": "የሙከራ ማሳሰቢያ፦",
    "This dashboard is an interface for a project prototype. It does not replace clinical assessment. Configure and validate all alert rules with qualified clinicians before using real patient data.":
      "ይህ ዳሽቦርድ ለፕሮጀክት ሙከራ የተሠራ ነው። የሕክምና ምርመራን አይተካም። እውነተኛ የታካሚ መረጃ ከመጠቀምዎ በፊት የማስጠንቀቂያ ደንቦችን ብቁ ከሆኑ ባለሙያዎች ጋር ያረጋግጡ።",
    Details: "ዝርዝር",
    Phone: "ስልክ",
    "Latest reading": "የቅርብ ውጤት",
    History: "ታሪክ",
    Time: "ሰዓት",
    HR: "የልብ ምት",
    Temp: "ሙቀት",
    Feelings: "ስሜት",
    "Mother wrote how she feels. Please read it.":
      "እናትየው የሚሰማትን ጽፋለች። እባክዎ ያንብቡት።",
    "Mother reports the baby is moving less than usual.":
      "እናትየው የሕፃኑ እንቅስቃሴ መቀነሱን ገልጻለች።",
  };
  const PATTERNS = [
    [/^URGENT: (.*)$/, "አስቸኳይ፦ $1"],
    [/^REVIEW: (.*)$/, "ይገምገም፦ $1"],
    [/^(\d+) alerts?$/, "$1 ማስጠንቀቂያ"],
    [/^(\d+) patients?$/, "$1 ታካሚ"],
    [/^Updated (.*)$/, "የታደሰው $1"],
    [/^Not updating: (.*)$/, "አልታደሰም፦ $1"],
    [/^Her words: ([\s\S]*)$/, "በራሷ አባባል፦ $1"],
    [/^(.*) · No readings yet$/, "$1 · ገና ውጤት የለም"],
    [
      /^Heart rate (.*) bpm is far outside the limit\.$/,
      "የልብ ምት $1 ከገደቡ እጅግ ወጥቷል።",
    ],
    [
      /^Heart rate (.*) bpm is outside the review range\.$/,
      "የልብ ምት $1 ከመደበኛው ክልል ውጭ ነው።",
    ],
    [/^SpO2 (.*)% is below the limit\.$/, "SpO2 $1% ከገደቡ በታች ነው።"],
    [/^Temperature (.*) °C indicates fever\.$/, "ሙቀት $1 °C ትኩሳትን ያሳያል።"],
    [/^Temperature (.*) °C is raised\.$/, "ሙቀት $1 °C ከፍ ብሏል።"],
    [/^Mark this alert for (.*) as reviewed\?$/, "የ$1 ማስጠንቀቂያ ታይቷል ተብሎ ይመዝገብ?"],
  ];

  let lang = "en";
  try {
    lang = localStorage.getItem("lang") || "en";
  } catch {}

  const translate = (text) => {
    const key = text.replace(/\s+/g, " ").trim();
    if (Object.hasOwn(AM, key)) return AM[key];
    for (const [pattern, result] of PATTERNS) {
      if (pattern.test(text.trim()))
        return text.trim().replace(pattern, result);
    }
    return text;
  };
  window.t = (text) => (lang === "am" ? translate(text) : text);

  const apply = (node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const out = translate(node.nodeValue);
      if (out !== node.nodeValue) node.nodeValue = out;
    } else if (
      node.nodeType === Node.ELEMENT_NODE &&
      !["SCRIPT", "STYLE", "TEXTAREA"].includes(node.tagName)
    ) {
      for (const name of ["placeholder", "aria-label"]) {
        if (node.hasAttribute(name))
          node.setAttribute(name, translate(node.getAttribute(name)));
      }
      node.childNodes.forEach(apply);
    } else if (node.tagName === "TEXTAREA") {
      node.placeholder = translate(node.placeholder);
    }
  };

  const languageSelect = document.createElement("select");
  languageSelect.className = "lang-select";
  languageSelect.setAttribute("aria-label", "Language");
  languageSelect.innerHTML =
    '<option value="am">አማ</option><option value="en">EN</option>';
  languageSelect.value = lang;
  languageSelect.addEventListener("change", () => {
    try {
      localStorage.setItem("lang", languageSelect.value);
    } catch {}
    location.reload();
  });
  document.querySelector(".site-header").appendChild(languageSelect);

  if (lang === "am") {
    document.documentElement.lang = "am";
    document.title = translate(document.title);
    apply(document.body);
    new MutationObserver((changes) =>
      changes.forEach((change) =>
        change.type === "characterData"
          ? apply(change.target)
          : change.addedNodes.forEach(apply),
      ),
    ).observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
    });
  }
  document.querySelector(".site-header").appendChild(button);
})();
