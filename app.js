/* ==========================================================================
   DERMA-NOVA | CeraVe Skin Intelligence
   100% Client-Side ES6+ Application:
   - Multi-Page / Tabbed SPA View Navigation (Home, Face Scan AI, Issues, Vitamins, Diet)
   - Living Interactive Hexagonal Emblem + 3 Essential Ceramides Live Telemetry
   - Hybrid Face Detector (MediaPipe CDN + Native FaceDetector + Center-Weighted YCbCr/HSV)
   - Animated Cyan Face Targeting Box + Scan Report + "What to Eat & Avoid" Diet Card
   - Vitamins & Serums Guide + Safe Layering Checker
   - Skin Diet & Everyday Foods + Hydration Counter
   - 5-Language Live Switcher (EN, HI, BHO, ES, FR)
   - Floating "Phantom AI" Skincare Agent (Built under TechPhantom by Vineet Mishra)
   ========================================================================== */

(() => {
  "use strict";

  /* ------------------------------------------------------------------------
     1. APPLICATION STATE
     ------------------------------------------------------------------------ */
  const VALID_VIEWS = ["home", "face-scan", "skin-issues", "vitamins-serums", "skin-diet", "face-yoga"];

  const state = {
    lang: "en",
    activeView: "home",
    activeCeramide: "eop",
    activeFilter: "all",
    activeIssueId: "acne",
    routineGoal: "balanced",
    routineTime: "am",
    completedSteps: new Set(),
    dietGoal: "all",
    waterGlasses: 4,
    fitzType: "III",
    fitzAutoDetect: true,
    activePillar: "all",
    highlightedYogaId: null,
    activeYogaTimer: null,
    weather: {
      uv: 5.4,
      humidity: 54,
      temp: 27,
      locationLabel: null,
      isLive: false
    },
    cameraStream: null,
    lastScanValid: false,
    lastScanMetrics: null,
    lastFaceBox: null,
    lastFaceSrcDims: null,
    mpDetector: null,
    mpLoadAttempted: false,
    chatHistory: [],
    isChatSending: false
  };

  /* ------------------------------------------------------------------------
     2. TRANSLATIONS (ENGLISH, HINDI, BHOJPURI, SPANISH, FRENCH)
     ------------------------------------------------------------------------ */
  const LANG_META = {
    en: { code: "EN", htmlLang: "en" },
    hi: { code: "HI", htmlLang: "hi" },
    bho: { code: "BHO", htmlLang: "bho" },
    es: { code: "ES", htmlLang: "es" },
    fr: { code: "FR", htmlLang: "fr" }
  };

  const I18N = {
    en: {
      brand: { sub: "CeraVe Skin Intelligence" },
      nav: {
        home: "Home",
        faceScan: "Face Scan AI",
        skinIssues: "Issues & Solutions",
        vitamins: "Vitamins & Serums",
        diet: "Skin Diet & Foods",
        faceYoga: "Face Yoga & Exercises",
        language: "Language"
      },
      hero: {
        badge: "CeraVe Skin Intelligence • Everyday Care Made Easy",
        title: "Smart Daily Skincare, Built for Real Life.",
        desc: "No confusing labels or complex routines. Scan your face in seconds, understand what your skin needs today, and get clear morning-and-night steps powered by 3 Essential Ceramides.",
        ctaScan: "Scan Your Face Now",
        ctaExplore: "Explore Skin Solutions",
        trust1: "100% On-Device Privacy",
        trust2: "3 Essential Ceramides",
        trust3: "Simple 3-Step Guides",
        hexHint: "Tap Emblem",
        telemetryTitle: "3 Essential Ceramides Live Telemetry",
        cycleBtn: "Next ↻"
      },
      hub: {
        card1Title: "Face Scan AI",
        card1Desc: "Scan your webcam or selfie for instant skin type, hydration, and food tips.",
        card2Title: "Issues & Solutions",
        card2Desc: "Fix pimples, dryness, dark spots, redness, or dandruff with 3 simple steps.",
        card3Title: "Vitamins & Serums",
        card3Desc: "Learn what Vitamin C, Niacinamide, and Retinol do—and what pairs safely.",
        card4Title: "Skin Diet & Foods",
        card4Desc: "Everyday foods to eat for clear, calm skin and items best to limit.",
        card5Title: "Face Yoga & Exercises",
        card5Desc: "6 guided poses with 60s practice timers for natural glow and puffiness relief."
      },
      fitz: {
        kicker: "MELANIN & SUN CALIBRATION",
        title: "Select Your Fitzpatrick Skin Tone (Type I – VI)",
        autoBtn: "Auto-Detect from Scan",
        uvLabel: "UV Alert",
        pihLabel: "Dark-Spot Risk",
        textureLabel: "CeraVe Texture"
      },
      weather: {
        liveTag: "LIVE SKIN WEATHER",
        locDefault: "Local Climate Check",
        locUser: "Your Current Area",
        locFallback: "Baseline Climate Mode",
        useMyLoc: "Use My Location",
        uvLabel: "UV Index",
        humidityLabel: "Humidity",
        tempLabel: "Temperature",
        adviceTitle: "How Today's Weather Affects Your Skin",
        loading: "Checking your local UV and air moisture...",
        uvLow: "Low",
        uvMod: "Moderate",
        uvHigh: "High",
        adviceHighUv: "Strong sun outside today—put on CeraVe AM SPF 50 before stepping out so dark spots and tanning stay away.",
        adviceDryAir: "The air is quite dry today—apply CeraVe Moisturising Cream on slightly damp skin to stop tightness.",
        adviceHumidHeat: "Warm and humid weather today—wash with a gentle foaming cleanser and use a light lotion so pores feel fresh.",
        adviceBalanced: "Comfortable weather today—stick to a gentle wash, light moisturizer, and morning sunscreen to keep your skin calm."
      },
      scan: {
        kicker: "AI FACE & SKIN CHECK",
        title: "Smart AI Skin Analyser",
        subtitle: "Use your webcam, upload any clear selfie or portrait photo, or test with our sample face. Our smart face detector frames your face and builds your routine & skin diet card.",
        btnCamera: "Live Webcam",
        btnUpload: "Upload Photo",
        btnSample: "Try Sample Face",
        dropTitle: "Drop a Selfie or Start Live Camera",
        dropSub: "Works even with large backgrounds—just keep your face centered in clear light.",
        captureBtn: "Capture & Analyse Skin",
        stopCamBtn: "Stop Camera",
        privacy: "Processed right inside your browser. Your photo never leaves your device.",
        invalidTag: "FACE VALIDATION BLOCKED",
        invalidMsg: "Invalid Image Detected: Please upload or scan a clear photo of a human face or skin only.",
        reasonDark: "The image or camera view looks too dark or covered. Try brighter front lighting.",
        reasonBright: "The image is too bright or washed out to see skin clearly.",
        reasonBlank: "No facial features or natural skin texture detected—looks like a blank or flat surface.",
        reasonNoSkin: "No human face or natural skin cluster was detected in the center frame.",
        reasonLandscape: "This looks like outdoor scenery or a non-skin background rather than a human portrait.",
        reasonClutter: "This looks like a non-human object, animal, graphic, or text screenshot rather than a human face.",
        idleBadge: "READY FOR SCAN",
        idleTitle: "What Your Skin Scan Tells You",
        idleDesc: "Once a human face or skin area is locked in the center portrait zone, DERMA-NOVA creates your instant care plan:",
        idleItem1: "<strong>Your Skin Type:</strong> Dry, Oily, Balanced, or Sensitive.",
        idleItem2: "<strong>Hydration & Barrier Score:</strong> Easy 0–100 health reading.",
        idleItem3: "<strong>CeraVe Match & Food Guide:</strong> Products plus What to Eat & Avoid.",
        verifiedBadge: "Human Face Locked & Verified",
        resultTitle: "Your 4-Pillar Skin Plan",
        scanAgain: "New Scan",
        pillarAll: "All 4 Pillars",
        pillar1Tab: "1. Skin & Melanin",
        pillar2Tab: "2. AM & PM Routine",
        pillar3Tab: "3. Diet Card",
        pillar4Tab: "4. Face Yoga",
        pillar1Head: "PILLAR 1 • SKIN & MELANIN PROFILE",
        pillar2Head: "PILLAR 2 • COMPLETE MORNING (AM) & NIGHT (PM) CERAVE ROUTINE",
        pillar3Head: "PILLAR 3 • PERSONALIZED SKIN DIET CARD",
        pillar4Head: "PILLAR 4 • YOUR MATCHED 5-MINUTE FACE YOGA ROUTINE",
        amBoxTitle: "☀ Morning (AM)",
        pmBoxTitle: "☾ Night (PM)",
        openYogaBtn: "Open Posture Guide →",
        metricType: "Skin Type",
        metricHydration: "Hydration Score",
        metricBarrier: "Barrier Health",
        recRoutineTitle: "Recommended CeraVe Routine",
        dietCardTitle: "What to Eat & Avoid for Your Skin",
        eatLabel: "✓ Eat More",
        avoidLabel: "✕ Limit",
        applyRoutineBtn: "Open My Daily Routine",
        fullDietBtn: "Full Skin Diet Guide →",
        laserStep1: "Scanning center portrait zone...",
        laserStep2: "Reading hydration & oil balance...",
        laserStep3: "Building CeraVe & diet match...",
        camError: "Could not access camera. Please allow camera permission or upload a selfie instead.",
        faceLockedTag: "FACE LOCKED",
        types: {
          oily: "Oily & Shiny T-Zone",
          dry: "Dry & Thirsty",
          sensitive: "Sensitive & Redness-Prone",
          balanced: "Balanced / Combination"
        },
        barriers: {
          strong: "Strong & Calm",
          moderate: "Needs Extra Moisture",
          stressed: "Needs Gentle Repair"
        },
        summaries: {
          oily: "Your forehead and nose show extra shine. A gentle foaming wash and oil-free moisture will keep pores clear without drying your skin.",
          dry: "Your skin looks a bit tight and thirsty for moisture. Rich ceramides on damp skin will lock water in all day.",
          sensitive: "We noticed mild redness or warmth. Keep things super gentle—avoid harsh scrubs and stick to soothing ceramide cream.",
          balanced: "Your skin looks fairly balanced overall. Keep it healthy with a mild daily wash, light hydration, and SPF 50 every morning."
        }
      },
      issues: {
        kicker: "EVERYDAY SKIN HELP",
        title: "Issues & Simple CeraVe Solutions",
        subtitle: "Pick what bothers your skin most. See why it happens in plain words, exact CeraVe products, and your Morning & Night routine steps.",
        filterAll: "All Concerns",
        filterFace: "Face & Pores",
        filterBarrier: "Dryness & Redness",
        filterScalp: "Scalp & Hair",
        tapHint: "View simple steps →",
        whyLabel: "Why this happens:",
        productsHeading: "Exact CeraVe Products Needed",
        morningTitle: "Morning Guide (AM)",
        nightTitle: "Night Guide (PM)",
        applyBtn: "Load Into Tracker Below",
        stepPrefix: "Step"
      },
      routine: {
        kicker: "MORNING & NIGHT CHECKLIST",
        title: "Daily 3-Step Routine Tracker",
        goalBalanced: "Balanced Care",
        goalOily: "Oily & Pimples",
        goalDry: "Dry & Tight",
        goalSensitive: "Redness & Gentle",
        amTab: "Morning (Protect)",
        pmTab: "Night (Repair)",
        progressHint: "{done} of 3 steps completed today",
        progressAllDone: "All 3 steps complete! Your skin barrier is protected."
      },
      vitamins: {
        kicker: "SMART INGREDIENT GUIDE",
        title: "Vitamins & Serums Made Simple",
        subtitle: "Understand what popular skin vitamins and active serums actually do in plain language, when to apply them, and which ones mix safely together.",
        pairBadge: "SAFE LAYERING CHECKER",
        pairTitle: "Can I Mix These Two Together?",
        pairSub: "Pick any two ingredients to check if they are safe together or best used at different times."
      },
      diet: {
        kicker: "INSIDE-OUT SKIN NUTRITION",
        title: "Skin Diet & Everyday Foods",
        subtitle: "What you put on your plate shows on your face. Pick your skin goal to see the best everyday foods to eat and what to keep in moderation.",
        goalAll: "All Skin Goals",
        goalAcne: "Clear Pimples & Oil",
        goalDry: "Deep Hydration",
        goalGlow: "Even Glow & Spots",
        goalCalm: "Calm Redness",
        eatBadge: "EAT MORE OFTEN",
        eatTitle: "Skin-Loving Everyday Foods",
        avoidBadge: "ENJOY IN MODERATION",
        avoidTitle: "Foods That Can Trigger Breakouts or Dryness",
        waterTitle: "Daily Skin Hydration Counter",
        waterDesc: "Aim for 8 glasses of plain water a day to help skin stay bouncy and calm.",
        glassesUnit: "glasses"
      },
      yoga: {
        kicker: "NATURAL GLOW & LYMPHATIC CARE",
        title: "Face Yoga & Skin Exercises",
        subtitle: "Gentle daily poses and breathwork boost oxygen-rich blood flow, calm facial tension, and reduce morning puffiness. Always start with clean hands and a thin layer of moisturizer or oil for smooth glide.",
        postureLabel: "Posture Setup:",
        stepsLabel: "Step-by-Step Guide:",
        startBtn: "Start 60s Guided Timer",
        pauseBtn: "Pause",
        resumeBtn: "Resume",
        doneCue: "Great job! Pose complete.",
        readyCue: "Ready to begin",
        readySub: "60-second guided hold & breath timer"
      },
      footer: {
        brandDesc: "Making healthy daily skincare simple, approachable, and science-backed for everyone—powered by 3 Essential Ceramides.",
        builtByTag: "BUILT BY",
        teamName: "Created & Engineered by Team TechPhantom",
        leadName: "Lead Architect: Vineet Mishra",
        navHeading: "Quick Navigation",
        resourcesHeading: "Trusted Skin & Government Health Resources",
        linkWho: "World Health Organization (WHO) Skin Health",
        linkAad: "American Academy of Dermatology (AAD)",
        linkIadvl: "Indian Association of Dermatologists (IADVL)",
        linkMohfw: "Ministry of Health & Family Welfare (MoHFW India)",
        linkCerave: "CeraVe Official Product Guide",
        disclaimer: "<strong>Medical Disclaimer:</strong> DERMA-NOVA provides everyday skincare guidance and product education to support your daily care routine. It does not diagnose medical conditions or replace advice from a certified doctor or dermatologist. Always consult a healthcare professional for severe, painful, or persistent skin concerns."
      },
      chat: {
        subtitle: "Skin Health & Nutrition Assistant",
        orbLabel: "Phantom AI",
        placeholder: "Ask Phantom AI about skin, serums, or diet...",
        greeting: "Hi! I'm Phantom AI. Ask me anything in simple words about skincare, CeraVe routines, serums, face yoga, or healthy skin foods!",
        chips: [
          "How do I stop pimples?",
          "Can I mix Vitamin C and Niacinamide?",
          "What foods clear oily skin?",
          "My face feels tight after washing"
        ],
        refusal: "I'm Phantom AI, a dedicated skin health & wellness specialist. I can only help with skincare, routines, serums, face yoga, and healthy skin nutrition—ask me anything about your skin!"
      }
    },

    hi: {
      brand: { sub: "सेरावी स्किन इंटेलिजेंस" },
      nav: {
        home: "होम",
        faceScan: "फेस स्कैन AI",
        skinIssues: "समस्या व उपाय",
        vitamins: "विटामिन व सीरम",
        diet: "स्किन डाइट व भोजन",
        faceYoga: "फेस योगा व व्यायाम",
        language: "भाषा"
      },
      hero: {
        badge: "सेरावी स्किन इंटेलिजेंस • रोज़ की देखभाल अब आसान",
        title: "स्मार्ट दैनिक स्किनकेयर, असली ज़िंदगी के लिए।",
        desc: "अब मुश्किल नामों से उलझने की ज़रूरत नहीं। सेकंडों में चेहरा स्कैन करें, जानें कि आज आपकी त्वचा को क्या चाहिए, और 3 एसेंशियल सेरामाइड्स के साथ आसान रूटीन पाएं।",
        ctaScan: "अभी अपना चेहरा स्कैन करें",
        ctaExplore: "त्वचा समाधान देखें",
        trust1: "100% डिवाइस पर सुरक्षित",
        trust2: "3 आवश्यक सेरामाइड्स",
        trust3: "आसान 3-स्टेप गाइड",
        hexHint: "प्रतीक दबाएं",
        telemetryTitle: "3 आवश्यक सेरामाइड्स लाइव जानकारी",
        cycleBtn: "अगला ↻"
      },
      hub: {
        card1Title: "फेस स्कैन AI",
        card1Desc: "त्वचा का प्रकार, नमी स्कोर और सही आहार जानने के लिए चेहरा स्कैन करें।",
        card2Title: "समस्या व उपाय",
        card2Desc: "पिंपल्स, रूखापन, दाग, लाली या डैंड्रफ को 3 आसान स्टेप्स में संभालें।",
        card3Title: "विटामिन व सीरम",
        card3Desc: "जानें विटामिन C, नियासिनमाइड और रेटिनॉल कैसे काम करते हैं।",
        card4Title: "स्किन डाइट व भोजन",
        card4Desc: "साफ और चमकदार त्वचा के लिए क्या खाएं और किन चीजों से बचें।",
        card5Title: "फेस योगा व व्यायाम",
        card5Desc: "प्राकृतिक चमक व सूजन कम करने के लिए 6 आसान पोज़ और 60-सेकंड टाइमर।"
      },
      fitz: {
        kicker: "मेलेनिन व धूप सुरक्षा स्तर",
        title: "अपना फिट्ज़पैट्रिक स्किन टोन चुनें (Type I – VI)",
        autoBtn: "स्कैन से अपने-आप पहचानें",
        uvLabel: "UV चेतावनी",
        pihLabel: "दाग-धब्बे जोखिम",
        textureLabel: "CeraVe टेक्सचर"
      },
      weather: {
        liveTag: "लाइव स्किन मौसम",
        locDefault: "स्थानीय मौसम जांच",
        locUser: "आपका वर्तमान क्षेत्र",
        locFallback: "बेसलाइन मौसम मोड",
        useMyLoc: "मेरी लोकेशन चुनें",
        uvLabel: "UV इंडेक्स",
        humidityLabel: "नमी (Humidity)",
        tempLabel: "तापमान",
        adviceTitle: "आज का मौसम आपकी त्वचा को कैसे प्रभावित करता है",
        loading: "आपके आसपास की UV और नमी जांची जा रही है...",
        uvLow: "कम",
        uvMod: "मध्यम",
        uvHigh: "तेज़",
        adviceHighUv: "आज बाहर धूप तेज़ है—काले धब्बों और टैनिंग से बचने के लिए CeraVe AM SPF 50 जरूर लगाएं।",
        adviceDryAir: "आज हवा रूखी है—खिंचाव रोकने के लिए हल्की गीली त्वचा पर CeraVe Moisturising Cream लगाएं।",
        adviceHumidHeat: "आज मौसम गर्म और चिपचिपा है—फोमिंग क्लींजर और हल्का लोशन इस्तेमाल करें।",
        adviceBalanced: "आज मौसम संतुलित है—हल्के फेसवॉश, मॉइस्चराइज़र और सुबह सनस्क्रीन के साथ त्वचा शांत रखें।"
      },
      scan: {
        kicker: "AI फेस और स्किन जांच",
        title: "स्मार्ट AI स्किन एनालाइज़र",
        subtitle: "लाइव वेबकैम चालू करें, साफ सेल्फी या पोर्ट्रेट फोटो अपलोड करें, या सैंपल फेस आज़माएं। चेहरा लॉक होते ही आपको रूटीन और स्किन डाइट कार्ड मिलता है।",
        btnCamera: "लाइव वेबकैम",
        btnUpload: "फोटो अपलोड करें",
        btnSample: "सैंपल फेस आज़माएं",
        dropTitle: "सेल्फी डालें या लाइव कैमरा शुरू करें",
        dropSub: "बड़े बैकग्राउंड के साथ भी काम करता है—बस चेहरा साफ रोशनी में बीच में रखें।",
        captureBtn: "कैप्चर करें व स्कैन करें",
        stopCamBtn: "कैमरा बंद करें",
        privacy: "पूरी जांच आपके ब्राउज़र में होती है। आपकी फोटो कहीं अपलोड नहीं होती।",
        invalidTag: "चेहरा जांच ब्लॉक हुई",
        invalidMsg: "अमान्य छवि (Invalid Image): कृपया केवल इंसान के चेहरे या त्वचा की साफ फोटो अपलोड या स्कैन करें।",
        reasonDark: "फोटो बहुत अंधेरी या ढकी हुई है। कृपया साफ रोशनी में प्रयास करें।",
        reasonBright: "फोटो बहुत ज़्यादा चमकदार है, त्वचा साफ नहीं दिख रही।",
        reasonBlank: "कोई चेहरा या प्राकृतिक त्वचा नहीं दिखी—यह खाली या समतल सतह लगती है।",
        reasonNoSkin: "फोटो के बीच के हिस्से में इंसान का चेहरा या त्वचा नहीं मिली।",
        reasonLandscape: "यह इंसान के पोर्ट्रेट के बजाय बाहरी दृश्य या बैकग्राउंड लगता है।",
        reasonClutter: "यह इंसान के चेहरे के बजाय कोई वस्तु, जानवर या टेक्स्ट स्क्रीनशॉट लगता है।",
        idleBadge: "स्कैन के लिए तैयार",
        idleTitle: "आपका स्किन स्कैन क्या बताता है",
        idleDesc: "चेहरा लॉक होने के बाद DERMA-NOVA सेकंडों में आपकी पूरी देखभाल योजना तैयार करता है:",
        idleItem1: "<strong>त्वचा का प्रकार:</strong> रूखी, तैलीय, संतुलित या संवेदनशील।",
        idleItem2: "<strong>हाइड्रेशन और बैरियर स्कोर:</strong> 0–100 में आसान रिपोर्ट।",
        idleItem3: "<strong>CeraVe मैच व आहार गाइड:</strong> जरूरी क्रीम और क्या खाएं / बचें।",
        verifiedBadge: "इंसानी चेहरा लॉक व सत्यापित",
        resultTitle: "आपकी 4-पिलर स्किन योजना",
        scanAgain: "नया स्कैन",
        pillarAll: "सभी 4 पिलर",
        pillar1Tab: "1. स्किन व मेलेनिन",
        pillar2Tab: "2. AM व PM रूटीन",
        pillar3Tab: "3. डाइट कार्ड",
        pillar4Tab: "4. फेस योगा",
        pillar1Head: "पिलर 1 • स्किन और मेलेनिन प्रोफ़ाइल",
        pillar2Head: "पिलर 2 • सुबह (AM) व रात (PM) पूरा CeraVe रूटीन",
        pillar3Head: "पिलर 3 • व्यक्तिगत स्किन डाइट कार्ड",
        pillar4Head: "पिलर 4 • आपका 5-मिनट फेस योगा रूटीन",
        amBoxTitle: "☀ सुबह (AM)",
        pmBoxTitle: "☾ रात (PM)",
        openYogaBtn: "पोज़ गाइड खोलें →",
        metricType: "त्वचा का प्रकार",
        metricHydration: "हाइड्रेशन स्कोर",
        metricBarrier: "बैरियर सेहत",
        recRoutineTitle: "सुझाया गया CeraVe रूटीन",
        dietCardTitle: "आपकी त्वचा के लिए क्या खाएं और क्या कम करें",
        eatLabel: "✓ अधिक खाएं",
        avoidLabel: "✕ कम करें",
        applyRoutineBtn: "मेरा दैनिक रूटीन खोलें",
        fullDietBtn: "पूरी स्किन डाइट देखें →",
        laserStep1: "पोर्ट्रेट हिस्से में चेहरा जांच रहे हैं...",
        laserStep2: "नमी और तेल संतुलन माप रहे हैं...",
        laserStep3: "सही CeraVe व डाइट चुन रहे हैं...",
        camError: "कैमरा शुरू नहीं हो सका। कृपया अनुमति दें या सेल्फी अपलोड करें।",
        faceLockedTag: "चेहरा लॉक",
        types: {
          oily: "तैलीय और चमकदार टी-ज़ोन",
          dry: "रूखी और प्यासी त्वचा",
          sensitive: "संवेदनशील और लाली वाली त्वचा",
          balanced: "संतुलित / कॉम्बिनेशन त्वचा"
        },
        barriers: {
          strong: "मज़बूत और शांत",
          moderate: "अतिरिक्त नमी की ज़रूरत",
          stressed: "कोमल मरम्मत की ज़रूरत"
        },
        summaries: {
          oily: "माथे और नाक पर अतिरिक्त चमक है। हल्का फोमिंग क्लींजर और ऑयल-फ्री नमी रोमछिद्र साफ रखेगी।",
          dry: "त्वचा थोड़ी खिंची और प्यासी लग रही है। हल्की गीली त्वचा पर सेरामाइड क्रीम दिनभर नमी रोकेगी।",
          sensitive: "हल्की लाली दिखी है। स्क्रब से बचें और केवल शांत करने वाली सेरामाइड क्रीम लगाएं।",
          balanced: "आपकी त्वचा काफी संतुलित दिख रही है। हल्के फेसवॉश, नमी और रोज़ SPF 50 से इसे स्वस्थ रखें।"
        }
      },
      issues: {
        kicker: "दैनिक त्वचा सहायता",
        title: "समस्याएं और आसान CeraVe उपाय",
        subtitle: "अपनी परेशानी चुनें। आसान भाषा में कारण समझें, सही CeraVe उत्पाद जानें और सुबह-रात के आसान स्टेप्स देखें।",
        filterAll: "सभी समस्याएं",
        filterFace: "चेहरा व दाग",
        filterBarrier: "रूखापन व लाली",
        filterScalp: "स्कैल्प व डैंड्रफ",
        tapHint: "आसान स्टेप्स देखें →",
        whyLabel: "यह क्यों होता है:",
        productsHeading: "जरूरी CeraVe उत्पाद",
        morningTitle: "सुबह का तरीका (AM)",
        nightTitle: "रात का तरीका (PM)",
        applyBtn: "नीचे ट्रैकर में लगाएं",
        stepPrefix: "स्टेप"
      },
      routine: {
        kicker: "सुबह और रात चेकलिस्ट",
        title: "दैनिक 3-स्टेप रूटीन ट्रैकर",
        goalBalanced: "संतुलित देखभाल",
        goalOily: "तैलीय व पिंपल्स",
        goalDry: "रूखी व खिंची त्वचा",
        goalSensitive: "लाली व कोमल देखभाल",
        amTab: "सुबह (सुरक्षा)",
        pmTab: "रात (मरम्मत)",
        progressHint: "आज के {done} में से 3 स्टेप पूरे",
        progressAllDone: "तीनों स्टेप पूरे! आपकी त्वचा का सुरक्षा कवच तैयार है।"
      },
      vitamins: {
        kicker: "स्मार्ट सामग्री गाइड",
        title: "विटामिन और सीरम की आसान समझ",
        subtitle: "जानें कि लोकप्रिय विटामिन और सीरम वास्तव में क्या करते हैं, इन्हें कब लगाना चाहिए और किन्हें साथ मिलाना सुरक्षित है।",
        pairBadge: "सुरक्षित लेयरिंग जांच",
        pairTitle: "क्या मैं इन दोनों को साथ लगा सकता हूँ?",
        pairSub: "कोई भी दो सामग्री चुनें और जानें कि वे एक साथ सुरक्षित हैं या अलग-अलग समय पर।"
      },
      diet: {
        kicker: "अंदर से त्वचा पोषण",
        title: "स्किन डाइट और दैनिक भोजन",
        subtitle: "जो आप खाते हैं उसका असर चेहरे पर दिखता है। अपना लक्ष्य चुनें और सही भोजन जानें।",
        goalAll: "सभी लक्ष्य",
        goalAcne: "पिंपल्स व तेल कम",
        goalDry: "गहरी नमी",
        goalGlow: "साफ चमक व दाग",
        goalCalm: "लाली शांत करें",
        eatBadge: "अधिक खाएं",
        eatTitle: "त्वचा के लिए फायदेमंद रोज़ के खाद्य पदार्थ",
        avoidBadge: "सीमित मात्रा में लें",
        avoidTitle: "वे चीजें जो दाने या रूखापन बढ़ा सकती हैं",
        waterTitle: "दैनिक पानी गिलास काउंटर",
        waterDesc: "त्वचा को ताज़ा और कोमल रखने के लिए रोज़ 8 गिलास पानी पिएं।",
        glassesUnit: "गिलास"
      },
      yoga: {
        kicker: "प्राकृतिक चमक व रक्त संचार",
        title: "फेस योगा और त्वचा व्यायाम",
        subtitle: "हल्के दैनिक योगा पोज़ ऑक्सीजन वाला रक्त प्रवाह बढ़ाते हैं और चेहरे की सूजन कम करते हैं। हमेशा साफ हाथों और हल्के मॉइस्चराइज़र के साथ शुरुआत करें।",
        postureLabel: "सही मुद्रा (Posture):",
        stepsLabel: "आसान स्टेप्स:",
        startBtn: "60s गाइडेड टाइमर शुरू करें",
        pauseBtn: "रोकें",
        resumeBtn: "जारी रखें",
        doneCue: "बहुत बढ़िया! यह पोज़ पूरा हुआ।",
        readyCue: "शुरू करने के लिए तैयार",
        readySub: "60-सेकंड सांस व होल्ड टाइमर"
      },
      footer: {
        brandDesc: "हर किसी के लिए दैनिक त्वचा देखभाल को आसान, सरल और विज्ञान-आधारित बनाना—3 आवश्यक सेरामाइड्स की शक्ति के साथ।",
        builtByTag: "निर्माता",
        teamName: "Created & Engineered by Team TechPhantom",
        leadName: "Lead Architect: Vineet Mishra",
        navHeading: "त्वरित नेविगेशन",
        resourcesHeading: "विश्वसनीय त्वचा व सरकारी स्वास्थ्य स्रोत",
        linkWho: "विश्व स्वास्थ्य संगठन (WHO) स्किन हेल्थ",
        linkAad: "अमेरिकन एकेडमी ऑफ डर्मेटोलॉजी (AAD)",
        linkIadvl: "इंडियन एसोसिएशन ऑफ डर्मेटोलॉजिस्ट्स (IADVL)",
        linkMohfw: "स्वास्थ्य एवं परिवार कल्याण मंत्रालय (MoHFW भारत)",
        linkCerave: "CeraVe आधिकारिक उत्पाद गाइड",
        disclaimer: "<strong>चिकित्सा अस्वीकरण:</strong> DERMA-NOVA दैनिक त्वचा देखभाल और उत्पाद जानकारी में सहायता के लिए है। यह किसी डॉक्टर या त्वचा विशेषज्ञ की सलाह का विकल्प नहीं है।"
      },
      chat: {
        subtitle: "त्वचा स्वास्थ्य व पोषण सहायक",
        orbLabel: "Phantom AI",
        placeholder: "स्किन, सीरम या डाइट के बारे में Phantom AI से पूछें...",
        greeting: "नमस्ते! मैं Phantom AI हूँ। मुझसे आसान शब्दों में स्किनकेयर, CeraVe रूटीन, सीरम, फेस योगा या त्वचा के लिए स्वस्थ भोजन के बारे में कुछ भी पूछें!",
        chips: [
          "पिंपल्स कैसे रोकें?",
          "क्या विटामिन C और नियासिनमाइड साथ लगाएं?",
          "तैलीय त्वचा के लिए क्या खाएं?",
          "धोने के बाद चेहरा खिंचता है"
        ],
        refusal: "मैं Phantom AI हूँ, त्वचा स्वास्थ्य और देखभाल का समर्पित सहायक। मैं केवल स्किनकेयर, रूटीन, सीरम, फेस योगा और स्वस्थ त्वचा आहार में मदद कर सकता हूँ—अपनी त्वचा के बारे में कुछ भी पूछें!"
      }
    },

    bho: {
      brand: { sub: "सेरावी स्किन इंटेलिजेंस" },
      nav: {
        home: "होम",
        faceScan: "फेस स्कैन AI",
        skinIssues: "दिक्कत आ उपाय",
        vitamins: "विटामिन आ सीरम",
        diet: "स्किन डाइट आ खाना",
        faceYoga: "फेस योगा आ व्यायाम",
        language: "भाषा"
      },
      hero: {
        badge: "सेरावी स्किन इंटेलिजेंस • रोज के देखभाल एकदम आसान",
        title: "रोज के स्मार्ट स्किनकेयर, हर दिन खातिर।",
        desc: "कठिन नाम से घबराए के जरूरत नइखे। कुछ सेकंड में चेहरा स्कैन करीं, जानीं आज रउरा त्वचा के का चाहीं, आ 3 जरूरी सेरामाइड्स के साथ आसान तरीका अपनाईं।",
        ctaScan: "अभी चेहरा स्कैन करीं",
        ctaExplore: "त्वचा के उपाय देखीं",
        trust1: "100% रउरा डिवाइस पर सुरक्षित",
        trust2: "3 जरूरी सेरामाइड्स",
        trust3: "आसान 3-स्टेप तरीका",
        hexHint: "प्रतीक दबाईं",
        telemetryTitle: "3 जरूरी सेरामाइड्स लाइव जानकारी",
        cycleBtn: "आगे ↻"
      },
      hub: {
        card1Title: "फेस स्कैन AI",
        card1Desc: "चेहरा स्कैन कर के त्वचा के किसिम, नमी आ खान-पान के सलाह पाईं।",
        card2Title: "दिक्कत आ उपाय",
        card2Desc: "पिंपल्स, सूखापन, दाग, लाली आ रूसी खातिर 3 आसान कदम।",
        card3Title: "विटामिन आ सीरम",
        card3Desc: "जानीं विटामिन C, नियासिनमाइड आ रेटिनॉल कइसे काम करेला।",
        card4Title: "स्किन डाइट आ खाना",
        card4Desc: "साफ चेहरा खातिर का खाए के चाहीं आ का कम करे के चाहीं।",
        card5Title: "फेस योगा आ व्यायाम",
        card5Desc: "नेचुरल चमक आ सूजन कम करे खातिर 6 आसान योगा आ 60-सेकंड टाइमर।"
      },
      fitz: {
        kicker: "मेलेनिन आ धूप जांच",
        title: "आपन फिट्ज़पैट्रिक स्किन टोन चुनीं (Type I – VI)",
        autoBtn: "स्कैन से अपने-आप पहचानीं",
        uvLabel: "UV चेतावनी",
        pihLabel: "दाग के खतरा",
        textureLabel: "CeraVe टेक्सचर"
      },
      weather: {
        liveTag: "लाइव स्किन मौसम",
        locDefault: "आसपास के मौसम जांच",
        locUser: "रउरा मौजूदा इलाका",
        locFallback: "सामान्य मौसम मोड",
        useMyLoc: "हमर लोकेशन चुनीं",
        uvLabel: "UV (धूप तेज)",
        humidityLabel: "हवा में नमी",
        tempLabel: "तापमान",
        adviceTitle: "आज के मौसम रउरा चेहरा पर कइसन असर डाली",
        loading: "रउरा आसपास के धूप आ हवा के नमी देखल जा रहल बा...",
        uvLow: "हल्का",
        uvMod: "ठीक-ठाक",
        uvHigh: "तेज",
        adviceHighUv: "आज बाहर धूप तेज बा—करिया दाग से बचे खातिर बाहर जाए से पहिले CeraVe AM SPF 50 जरूर लगाईं।",
        adviceDryAir: "आज हवा सूखल बा—खिंचाव रोके खातिर हल्का भीजल चेहरा पर CeraVe Moisturising Cream लगाईं।",
        adviceHumidHeat: "आज गरमी आ चिपचिपा मौसम बा—चेहरा साफ रखे खातिर फोमिंग क्लींजर आ हल्का लोशन लगाईं।",
        adviceBalanced: "आज मौसम बढ़िया बा—हल्का फेसवॉश, क्रीम आ सुबह सनस्क्रीन से त्वचा के शांत रखीं।"
      },
      scan: {
        kicker: "AI चेहरा आ त्वचा जांच",
        title: "स्मार्ट AI स्किन एनालाइज़र",
        subtitle: "लाइव कैमरा खोलीं, साफ सेल्फी या पोर्ट्रेट फोटो डालीं, चाहे सैंपल चेहरा आजमाईं। चेहरा लॉक भइला पर रउरा रूटीन आ खान-पान कार्ड मिल जाई।",
        btnCamera: "लाइव कैमरा",
        btnUpload: "फोटो अपलोड करीं",
        btnSample: "सैंपल चेहरा आजमाईं",
        dropTitle: "सेल्फी डालीं या लाइव कैमरा चालू करीं",
        dropSub: "बड़ा बैकग्राउंड वाला फोटो पर भी काम करेला—बस चेहरा उजाला में बीच में रखीं।",
        captureBtn: "फोटो खींचीं आ जांच करीं",
        stopCamBtn: "कैमरा बंद करीं",
        privacy: "सब जांच रउरा ब्राउज़र में होला। रउरा फोटो कहीं बाहर ना जाला।",
        invalidTag: "चेहरा जांच रोकल गइल",
        invalidMsg: "गलत फोटो मिलल: कृपया खाली इंसान के चेहरा या त्वचा के साफ फोटो अपलोड या स्कैन करीं।",
        reasonDark: "फोटो बहुत अंधेरा बा या कैमरा ढकल बा। उजाला में कोशिश करीं।",
        reasonBright: "फोटो बहुत तेज चमकत बा, त्वचा साफ नइखे दिखत।",
        reasonBlank: "कवनो चेहरा या असली त्वचा ना मिलल—ई खाली चाहे समतल सतह लागत बा।",
        reasonNoSkin: "फोटो के बीच वाला हिस्सा में इंसान के चेहरा या त्वचा ना दिखल।",
        reasonLandscape: "ई चेहरा ना, बल्कि बाहर के नजारा या बैकग्राउंड लागत बा।",
        reasonClutter: "ई चेहरा ना, बल्कि कवनो सामान, जानवर चाहे टेक्स्ट स्क्रीनशॉट लागत बा।",
        idleBadge: "स्कैन खातिर तैयार",
        idleTitle: "रउरा स्किन स्कैन का बताई",
        idleDesc: "चेहरा लॉक भइला के बाद DERMA-NOVA रउरा पूरा देखभाल प्लान तैयार करी:",
        idleItem1: "<strong>त्वचा के किसिम:</strong> सूखल, तैलीय, संतुलित या नाजुक।",
        idleItem2: "<strong>नमी आ सुरक्षा स्कोर:</strong> 0–100 में आसान नंबर।",
        idleItem3: "<strong>CeraVe जोड़ी आ डाइट:</strong> सही क्रीम आ का खाए-बचावे के बा।",
        verifiedBadge: "इंसान के चेहरा लॉक आ सही मिलल",
        resultTitle: "रउरा 4-पिलर स्किन प्लान",
        scanAgain: "नया स्कैन",
        pillarAll: "सब 4 पिलर",
        pillar1Tab: "1. स्किन व मेलेनिन",
        pillar2Tab: "2. AM आ PM रूटीन",
        pillar3Tab: "3. डाइट कार्ड",
        pillar4Tab: "4. फेस योगा",
        pillar1Head: "पिलर 1 • स्किन आ मेलेनिन प्रोफाइल",
        pillar2Head: "पिलर 2 • सुबह (AM) आ रात (PM) पूरा CeraVe रूटीन",
        pillar3Head: "पिलर 3 • रउरा खातिर स्किन डाइट कार्ड",
        pillar4Head: "पिलर 4 • रउरा खातिर 5-मिनट फेस योगा",
        amBoxTitle: "☀ सुबह (AM)",
        pmBoxTitle: "☾ रात (PM)",
        openYogaBtn: "पोज़ गाइड खोलीं →",
        metricType: "त्वचा के किसिम",
        metricHydration: "नमी स्कोर",
        metricBarrier: "सुरक्षा परत",
        recRoutineTitle: "सुझावल CeraVe रूटीन",
        dietCardTitle: "रउरा त्वचा खातिर का खाईं आ का कम करीं",
        eatLabel: "✓ बेसी खाईं",
        avoidLabel: "✕ कम करीं",
        applyRoutineBtn: "हमर रोज के रूटीन खोलीं",
        fullDietBtn: "पूरा स्किन डाइट देखीं →",
        laserStep1: "चेहरा आ रोशनी जांचत बानी...",
        laserStep2: "नमी आ तेल देखत बानी...",
        laserStep3: "CeraVe आ डाइट मिलावत बानी...",
        camError: "कैमरा चालू ना हो सकल। कृपया इजाजत दीं या सेल्फी अपलोड करीं।",
        faceLockedTag: "चेहरा लॉक",
        types: {
          oily: "तैलीय आ चमके वाला माथा-नाक",
          dry: "सूखल आ पियासल त्वचा",
          sensitive: "नाजुक आ लाली वाला त्वचा",
          balanced: "संतुलित / मिलल-जुलल त्वचा"
        },
        barriers: {
          strong: "मजबूत आ शांत",
          moderate: "अउर नमी के जरूरत",
          stressed: "हल्का मरम्मत के जरूरत"
        },
        summaries: {
          oily: "रउरा माथा आ नाक पर ज्यादा तेल दिखत बा। हल्का फोमिंग क्लींजर आ बिना तेल के नमी चेहरा साफ रखी।",
          dry: "रउरा त्वचा तनी सूखल आ खिंचल लागत बा। हल्का भीजल चेहरा पर सेरामाइड क्रीम दिन भर नमी रोक के रखी।",
          sensitive: "हल्का लाली के संकेत बा। जोर से रगड़े से बचीं आ खाली नरम सेरामाइड क्रीम लगाईं।",
          balanced: "रउरा त्वचा ठीक-ठाक संतुलित बा। रोज हल्का फेसवॉश, क्रीम आ सुबह SPF 50 से बढ़िया रखीं।"
        }
      },
      issues: {
        kicker: "रोजमर्रा के त्वचा मदद",
        title: "दिक्कत आ आसान CeraVe उपाय",
        subtitle: "जवन परेशानी तंग करत बा ऊ चुनीं। आसान बात में कारण आ सुबह-रात के कदम देखीं।",
        filterAll: "सब दिक्कत",
        filterFace: "चेहरा आ दाग",
        filterBarrier: "सूखापन आ लाली",
        filterScalp: "खोपड़ी आ रूसी",
        tapHint: "आसान तरीका देखीं →",
        whyLabel: "ई काहे होला:",
        productsHeading: "जरूरी CeraVe सामान",
        morningTitle: "सुबह के तरीका (AM)",
        nightTitle: "रात के तरीका (PM)",
        applyBtn: "नीचे ट्रैकर में जोड़ीं",
        stepPrefix: "कदम"
      },
      routine: {
        kicker: "सुबह आ रात के चेकलिस्ट",
        title: "रोज के 3-कदम रूटीन ट्रैकर",
        goalBalanced: "सामान्य देखभाल",
        goalOily: "तैलीय आ पिंपल्स",
        goalDry: "सूखल आ खिंचल",
        goalSensitive: "लाली आ नरम केयर",
        amTab: "सुबह (बचाव)",
        pmTab: "रात (मरम्मत)",
        progressHint: "आज 3 में से {done} कदम पूरा भइल",
        progressAllDone: "तीनों कदम पूरा! रउरा त्वचा के सुरक्षा कवच तैयार बा।"
      },
      vitamins: {
        kicker: "स्मार्ट सामग्री गाइड",
        title: "विटामिन आ सीरम के आसान समझ",
        subtitle: "जानीं विटामिन C, नियासिनमाइड आ रेटिनॉल त्वचा पर का असर करेला आ कवन चीज साथ लगावल सुरक्षित बा।",
        pairBadge: "सुरक्षित मिलावट जांच",
        pairTitle: "का ई दूनो साथ लगा सकत बानी?",
        pairSub: "कवनो दु चीज चुनीं आ देखीं कि साथ लगावल ठीक बा कि अलग समय पर।"
      },
      diet: {
        kicker: "भीतर से त्वचा पोषण",
        title: "स्किन डाइट आ रोज के खाना",
        subtitle: "जवन रउरा खायीं ओकर असर चेहरा पर दिखेला। आपन लक्ष्य चुनीं आ सही खाना जानीं।",
        goalAll: "सब लक्ष्य",
        goalAcne: "पिंपल्स आ तेल कम",
        goalDry: "गहरा नमी",
        goalGlow: "साफ चमक आ दाग",
        goalCalm: "लाली शांत करीं",
        eatBadge: "बेसी खाईं",
        eatTitle: "त्वचा खातिर बढ़िया रोज के खाना",
        avoidBadge: "कम मात्रा में लीं",
        avoidTitle: "जवन खाना दाना चाहे सूखापन बढ़ा सकेला",
        waterTitle: "रोज के पानी गिलास गिनती",
        waterDesc: "त्वचा के ताजा आ नरम रखे खातिर दिन में 8 गिलास पानी पीहीं।",
        glassesUnit: "गिलास"
      },
      yoga: {
        kicker: "प्राकृतिक चमक आ खून के बहाव",
        title: "फेस योगा आ त्वचा व्यायाम",
        subtitle: "हल्का रोज के योगा से चेहरा पर ऑक्सीजन आवेला आ सूजन कम होला। हमेशा साफ हाथ आ हल्का मॉइस्चराइजर लगा के शुरू करीं।",
        postureLabel: "सही बइठे-खड़ा होखे के तरीका:",
        stepsLabel: "आसान तरीका:",
        startBtn: "60s गाइडेड टाइमर चालू करीं",
        pauseBtn: "रोकीं",
        resumeBtn: "फेर शुरू करीं",
        doneCue: "शाबाश! ई आसन पूरा भइल।",
        readyCue: "शुरू करे खातिर तैयार",
        readySub: "60-सेकंड सांस आ अभ्यास टाइमर"
      },
      footer: {
        brandDesc: "हर केहू खातिर रोज के स्किनकेयर के एकदम आसान आ विज्ञान से जुड़ल बनावल—3 जरूरी सेरामाइड्स के साथ।",
        builtByTag: "निर्माता",
        teamName: "Created & Engineered by Team TechPhantom",
        leadName: "Lead Architect: Vineet Mishra",
        navHeading: "जल्दी लिंक",
        resourcesHeading: "भरोसेमंद त्वचा आ सरकारी सेहत वेबसाइट",
        linkWho: "विश्व स्वास्थ्य संगठन (WHO) स्किन हेल्थ",
        linkAad: "अमेरिकन एकेडमी ऑफ डर्मेटोलॉजी (AAD)",
        linkIadvl: "इंडियन एसोसिएशन ऑफ डर्मेटोलॉजिस्ट्स (IADVL)",
        linkMohfw: "स्वास्थ्य एवं परिवार कल्याण मंत्रालय (MoHFW भारत)",
        linkCerave: "CeraVe आधिकारिक प्रोडक्ट गाइड",
        disclaimer: "<strong>चिकित्सा सूचना:</strong> DERMA-NOVA खाली रोज के त्वचा देखभाल आ जानकारी खातिर बा। ई डॉक्टर के इलाज के जगह ना लेला।"
      },
      chat: {
        subtitle: "त्वचा सेहत आ पोषण मददगार",
        orbLabel: "Phantom AI",
        placeholder: "त्वचा, सीरम चाहे खाना के बारे में Phantom AI से पूछीं...",
        greeting: "प्रणाम! हम Phantom AI बानी। हमसे आसान बात में स्किनकेयर, CeraVe रूटीन, सीरम, फेस योगा या बढ़िया खाना के बारे में कुछो पूछीं!",
        chips: [
          "पिंपल्स कइसे कम करीं?",
          "विटामिन C आ नियासिनमाइड साथ लगाईं?",
          "तैलीय चेहरा खातिर का खाईं?",
          "धोवला पर खिंचाव काहे होला?"
        ],
        refusal: "हम Phantom AI बानी, खाली त्वचा सेहत आ देखभाल के विशेषज्ञ। हम केवल स्किनकेयर, रूटीन, सीरम, फेस योगा आ स्वस्थ खाना में मदद कर सकत बानी—अपना त्वचा के बारे में कुछो पूछीं!"
      }
    },

    es: {
      brand: { sub: "Inteligencia Cutánea CeraVe" },
      nav: {
        home: "Inicio",
        faceScan: "Escáner Facial AI",
        skinIssues: "Problemas y Soluciones",
        vitamins: "Vitaminas y Sérums",
        diet: "Dieta y Alimentos",
        faceYoga: "Yoga Facial y Ejercicios",
        language: "Idioma"
      },
      hero: {
        badge: "CeraVe Skin Intelligence • Cuidado diario sin complicaciones",
        title: "Cuidado Facial Inteligente, Hecho Simple.",
        desc: "Sin términos médicos complicados. Escanea tu rostro en segundos, descubre qué necesita tu piel hoy y sigue pasos claros con 3 Ceramidas Esenciales.",
        ctaScan: "Escanear Mi Rostro",
        ctaExplore: "Ver Soluciones",
        trust1: "100% Privado en tu Dispositivo",
        trust2: "3 Ceramidas Esenciales",
        trust3: "Guías Simples de 3 Pasos",
        hexHint: "Tocar Emblema",
        telemetryTitle: "Telemetría 3 Ceramidas Esenciales",
        cycleBtn: "Siguiente ↻"
      },
      hub: {
        card1Title: "Escáner Facial AI",
        card1Desc: "Analiza cámara o selfie para ver tu tipo de piel, hidratación y dieta.",
        card2Title: "Problemas y Soluciones",
        card2Desc: "Trata granos, sequedad, manchas, rojez o caspa en 3 pasos fáciles.",
        card3Title: "Vitaminas y Sérums",
        card3Desc: "Descubre qué hace cada sérum y qué combinaciones son seguras.",
        card4Title: "Dieta y Alimentos",
        card4Desc: "Alimentos cotidianos recomendados para una piel clara y tranquila.",
        card5Title: "Yoga Facial y Ejercicios",
        card5Desc: "6 posturas guiadas con temporizador de 60s para luminosidad natural."
      },
      fitz: {
        kicker: "CALIBRACIÓN DE MELANINA Y SOL",
        title: "Elige Tu Fototipo Fitzpatrick (Tipo I – VI)",
        autoBtn: "Auto-Detectar del Escaneo",
        uvLabel: "Alerta UV",
        pihLabel: "Riesgo de Manchas",
        textureLabel: "Textura CeraVe"
      },
      weather: {
        liveTag: "CLIMA PARA TU PIEL",
        locDefault: "Clima Local Actual",
        locUser: "Tu Ubicación Actual",
        locFallback: "Modo Climático Base",
        useMyLoc: "Usar Mi Ubicación",
        uvLabel: "Índice UV",
        humidityLabel: "Humedad",
        tempLabel: "Temperatura",
        adviceTitle: "Cómo Afecta el Clima de Hoy a Tu Piel",
        loading: "Consultando radiación UV y humedad local...",
        uvLow: "Bajo",
        uvMod: "Moderado",
        uvHigh: "Alto",
        adviceHighUv: "Hay sol fuerte hoy: aplica CeraVe AM SPF 50 antes de salir para evitar manchas oscuras.",
        adviceDryAir: "El aire está seco hoy: aplica CeraVe Moisturising Cream sobre la piel húmeda para evitar tirantez.",
        adviceHumidHeat: "Hace calor y humedad hoy: usa limpiador espumoso suave y loción ligera.",
        adviceBalanced: "Clima agradable hoy: mantén tu limpieza suave, hidratación y protector solar por la mañana."
      },
      scan: {
        kicker: "ANÁLISIS FACIAL AI",
        title: "Analizador Inteligente de Piel",
        subtitle: "Usa tu cámara web, sube cualquier selfie o retrato claro, o prueba nuestro rostro de muestra. Detectamos tu rostro y creamos tu rutina y dieta.",
        btnCamera: "Cámara en Vivo",
        btnUpload: "Subir Foto",
        btnSample: "Probar Muestra",
        dropTitle: "Sube una Selfie o Inicia la Cámara",
        dropSub: "Funciona incluso con fondos amplios—solo mantén tu rostro centrado con buena luz.",
        captureBtn: "Capturar y Analizar",
        stopCamBtn: "Detener Cámara",
        privacy: "Todo ocurre dentro de tu navegador. Tu foto nunca sale de tu dispositivo.",
        invalidTag: "VALIDACIÓN BLOQUEADA",
        invalidMsg: "Imagen No Válida: Por favor sube o escanea únicamente una foto clara de un rostro o piel humana.",
        reasonDark: "La imagen está demasiado oscura o tapada. Prueba con mejor iluminación.",
        reasonBright: "La imagen tiene demasiado brillo para distinguir la piel.",
        reasonBlank: "No se detectaron rasgos faciales ni textura natural—parece una superficie plana.",
        reasonNoSkin: "No se detectó un rostro humano ni tono natural de piel en el centro.",
        reasonLandscape: "Parece un paisaje o fondo exterior en lugar de un retrato humano.",
        reasonClutter: "Parece un objeto, animal o captura de texto en lugar de un rostro humano.",
        idleBadge: "LISTO PARA ESCANEAR",
        idleTitle: "Qué Revela Tu Escaneo",
        idleDesc: "Al enfocar un rostro en la zona central, DERMA-NOVA genera tu plan completo:",
        idleItem1: "<strong>Tipo de Piel:</strong> Seca, Grasa, Equilibrada o Sensible.",
        idleItem2: "<strong>Hidratación y Barrera:</strong> Puntuación clara de 0 a 100.",
        idleItem3: "<strong>Kit CeraVe y Dieta:</strong> Productos ideales más Qué Comer y Evitar.",
        verifiedBadge: "Rostro Humano Verificado",
        resultTitle: "Tu Plan de 4 Pilares",
        scanAgain: "Nuevo Escaneo",
        pillarAll: "Los 4 Pilares",
        pillar1Tab: "1. Piel y Melanina",
        pillar2Tab: "2. Rutina AM y PM",
        pillar3Tab: "3. Dieta",
        pillar4Tab: "4. Yoga Facial",
        pillar1Head: "PILAR 1 • PERFIL DE PIEL Y MELANINA",
        pillar2Head: "PILAR 2 • RUTINA CERAVE COMPLETA AM Y PM",
        pillar3Head: "PILAR 3 • TARJETA PERSONALIZADA DE DIETA",
        pillar4Head: "PILAR 4 • TU RUTINA DE 5 MINUTOS DE YOGA FACIAL",
        amBoxTitle: "☀ Mañana (AM)",
        pmBoxTitle: "☾ Noche (PM)",
        openYogaBtn: "Ver Guía de Postura →",
        metricType: "Tipo de Piel",
        metricHydration: "Hidratación",
        metricBarrier: "Salud de Barrera",
        recRoutineTitle: "Rutina CeraVe Recomendada",
        dietCardTitle: "Qué Comer y Evitar para Tu Piel",
        eatLabel: "✓ Comer Más",
        avoidLabel: "✕ Limitar",
        applyRoutineBtn: "Ver Mi Rutina Diaria",
        fullDietBtn: "Guía Completa de Dieta →",
        laserStep1: "Analizando zona central del retrato...",
        laserStep2: "Midiendo hidratación y brillo...",
        laserStep3: "Creando plan CeraVe y dieta...",
        camError: "No se pudo abrir la cámara. Permite el acceso o sube una selfie.",
        faceLockedTag: "ROSTRO FIJADO",
        types: {
          oily: "Grasa / Zona T Brillante",
          dry: "Seca y Deshidratada",
          sensitive: "Sensible / Con Rojez",
          balanced: "Equilibrada / Mixta"
        },
        barriers: {
          strong: "Fuerte y Calma",
          moderate: "Necesita Más Humectación",
          stressed: "Necesita Reparación Suave"
        },
        summaries: {
          oily: "Tu frente y nariz muestran brillo extra. Un limpiador espumoso suave y loción ligera equilibran sin resecar.",
          dry: "Tu piel luce algo tirante. Aplicar crema con ceramidas sobre la piel húmeda retendrá el agua todo el día.",
          sensitive: "Detectamos ligera rojez. Evita exfoliantes fuertes y usa una crema calmante con 3 ceramidas.",
          balanced: "Tu piel se ve bastante equilibrada. Mantenla así con limpieza suave, hidratación ligera y SPF 50 diario."
        }
      },
      issues: {
        kicker: "AYUDA DIARIA",
        title: "Problemas Comunes y Soluciones CeraVe",
        subtitle: "Elige tu preocupación principal. Mira por qué ocurre en palabras simples y sigue tu checklist diario.",
        filterAll: "Todos",
        filterFace: "Rostro y Poros",
        filterBarrier: "Sequedad y Rojez",
        filterScalp: "Cuero Cabelludo",
        tapHint: "Ver pasos simples →",
        whyLabel: "Por qué pasa esto:",
        productsHeading: "Productos CeraVe Necesarios",
        morningTitle: "Guía de Mañana (AM)",
        nightTitle: "Guía de Noche (PM)",
        applyBtn: "Cargar en Checklist Abajo",
        stepPrefix: "Paso"
      },
      routine: {
        kicker: "CHECKLIST AM Y PM",
        title: "Seguimiento Diario de 3 Pasos",
        goalBalanced: "Equilibrada",
        goalOily: "Grasa y Granitos",
        goalDry: "Seca y Tirante",
        goalSensitive: "Rojez y Suave",
        amTab: "Mañana (Proteger)",
        pmTab: "Noche (Reparar)",
        progressHint: "{done} de 3 pasos completados hoy",
        progressAllDone: "¡3 de 3 listos! Tu barrera cutánea está protegida."
      },
      vitamins: {
        kicker: "GUÍA DE INGREDIENTES",
        title: "Vitaminas y Sérums Explicados Fácil",
        subtitle: "Entiende qué hace cada vitamina y sérum, cuándo aplicarlo y cómo combinarlos de forma segura.",
        pairBadge: "VERIFICADOR DE MEZCLAS",
        pairTitle: "¿Puedo Mezclar Estos Dos Juntos?",
        pairSub: "Elige dos ingredientes para saber si funcionan bien juntos o en horarios distintos."
      },
      diet: {
        kicker: "NUTRICIÓN PARA LA PIEL",
        title: "Dieta Cutánea y Alimentos Diarios",
        subtitle: "Lo que comes también cuida tu piel. Elige tu meta para ver qué comer más y qué limitar.",
        goalAll: "Todas las Metas",
        goalAcne: "Controlar Granos",
        goalDry: "Hidratación Profunda",
        goalGlow: "Luminosidad y Manchas",
        goalCalm: "Calmar Rojez",
        eatBadge: "COMER CON FRECUENCIA",
        eatTitle: "Alimentos Amigos de Tu Piel",
        avoidBadge: "CON MODERACIÓN",
        avoidTitle: "Alimentos Que Pueden Provocar Brotes o Sequedad",
        waterTitle: "Contador Diario de Agua",
        waterDesc: "Apunta a 8 vasos de agua al día para mantener la piel suave.",
        glassesUnit: "vasos"
      },
      yoga: {
        kicker: "LUMINOSIDAD NATURAL Y DRENAJE",
        title: "Yoga Facial y Ejercicios de Piel",
        subtitle: "Las posturas diarias mejoran la circulación y alivian la tensión facial. Empieza siempre con manos limpias y una capa fina de hidratante.",
        postureLabel: "Postura Base:",
        stepsLabel: "Pasos Guiados:",
        startBtn: "Iniciar Temporizador 60s",
        pauseBtn: "Pausar",
        resumeBtn: "Reanudar",
        doneCue: "¡Excelente! Postura completada.",
        readyCue: "Listo para empezar",
        readySub: "Temporizador guiado de 60 segundos"
      },
      footer: {
        brandDesc: "Haciendo el cuidado diario de la piel simple, claro y respaldado por ciencia para todos—con 3 Ceramidas Esenciales.",
        builtByTag: "DESARROLLADO POR",
        teamName: "Created & Engineered by Team TechPhantom",
        leadName: "Lead Architect: Vineet Mishra",
        navHeading: "Navegación Rápida",
        resourcesHeading: "Recursos Oficiales y de Salud Dermatológica",
        linkWho: "Organización Mundial de la Salud (OMS)",
        linkAad: "Academia Estadounidense de Dermatología (AAD)",
        linkIadvl: "Asociación India de Dermatólogos (IADVL)",
        linkMohfw: "Ministerio de Salud y Bienestar Familiar (MoHFW India)",
        linkCerave: "Guía Oficial de Productos CeraVe",
        disclaimer: "<strong>Aviso Médico:</strong> DERMA-NOVA ofrece orientación diaria de cuidado cosmético y no sustituye la consulta con un médico o dermatólogo certificado."
      },
      chat: {
        subtitle: "Asistente de Salud Cutánea y Nutrición",
        orbLabel: "Phantom AI",
        placeholder: "Pregunta a Phantom AI sobre piel, sérums o dieta...",
        greeting: "¡Hola! Soy Phantom AI. Pregúntame en palabras simples sobre cuidado facial, rutinas CeraVe, sérums, yoga facial o alimentos saludables para la piel.",
        chips: [
          "¿Cómo controlar los granos?",
          "¿Puedo mezclar Vitamina C y Niacinamida?",
          "¿Qué alimentos limpian la piel grasa?",
          "Siento la cara tirante al lavar"
        ],
        refusal: "Soy Phantom AI, especialista dedicado a la salud y cuidado de la piel. Solo puedo ayudarte con rutinas faciales, sérums, yoga facial y nutrición cutánea—pregúntame lo que necesites sobre tu piel."
      }
    },

    fr: {
      brand: { sub: "Intelligence Cutanée CeraVe" },
      nav: {
        home: "Accueil",
        faceScan: "Scan Visage AI",
        skinIssues: "Problèmes & Solutions",
        vitamins: "Vitamines & Sérums",
        diet: "Alimentation & Peau",
        faceYoga: "Yoga Facial & Exercices",
        language: "Langue"
      },
      hero: {
        badge: "CeraVe Skin Intelligence • Le soin quotidien simplifié",
        title: "Soin Quotidien Intelligent, Pensé Pour la Vraie Vie.",
        desc: "Fini le jargon compliqué. Scannez votre visage en quelques secondes, comprenez les besoins de votre peau et suivez des étapes simples aux 3 Céramides Essentiels.",
        ctaScan: "Scanner Mon Visage",
        ctaExplore: "Voir les Solutions",
        trust1: "100% Privé sur Votre Appareil",
        trust2: "3 Céramides Essentiels",
        trust3: "Guides Simples en 3 Étapes",
        hexHint: "Toucher l'Emblème",
        telemetryTitle: "Télémétrie 3 Céramides Essentiels",
        cycleBtn: "Suivant ↻"
      },
      hub: {
        card1Title: "Scan Visage AI",
        card1Desc: "Scannez webcam ou selfie pour connaître type de peau, hydratation et conseils repas.",
        card2Title: "Problèmes & Solutions",
        card2Desc: "Gérez boutons, sécheresse, taches, rougeurs ou pellicules en 3 gestes simples.",
        card3Title: "Vitamines & Sérums",
        card3Desc: "Découvrez le rôle de la Vitamine C, Niacinamide et Rétinol sans jargon.",
        card4Title: "Alimentation & Peau",
        card4Desc: "Les meilleurs aliments du quotidien pour une peau apaisée et nette.",
        card5Title: "Yoga Facial & Exercices",
        card5Desc: "6 postures guidées avec minuteur 60s pour l'éclat et le drainage."
      },
      fitz: {
        kicker: "CALIBRATION MÉLANINE & SOLEIL",
        title: "Choisissez Votre Phototype Fitzpatrick (I – VI)",
        autoBtn: "Auto-Détection du Scan",
        uvLabel: "Alerte UV",
        pihLabel: "Risque de Taches",
        textureLabel: "Texture CeraVe"
      },
      weather: {
        liveTag: "MÉTÉO DE LA PEAU",
        locDefault: "Climat Local Actuel",
        locUser: "Votre Position Actuelle",
        locFallback: "Mode Climat Standard",
        useMyLoc: "Ma Position",
        uvLabel: "Indice UV",
        humidityLabel: "Humidité",
        tempLabel: "Température",
        adviceTitle: "Impact de la Météo du Jour sur Votre Peau",
        loading: "Analyse de l'indice UV et de l'humidité locale...",
        uvLow: "Faible",
        uvMod: "Modéré",
        uvHigh: "Élevé",
        adviceHighUv: "Soleil fort aujourd'hui : appliquez CeraVe AM SPF 50 avant de sortir pour éviter les taches brunes.",
        adviceDryAir: "Air sec aujourd'hui : appliquez la Crème Hydratante CeraVe sur peau légèrement humide.",
        adviceHumidHeat: "Temps chaud et humide : utilisez un nettoyant moussant doux et une lotion légère.",
        adviceBalanced: "Temps agréable aujourd'hui : gardez un nettoyage doux, une crème légère et un SPF matinal."
      },
      scan: {
        kicker: "ANALYSE VISAGE AI",
        title: "Analyseur de Peau Intelligent",
        subtitle: "Utilisez la webcam, importez un selfie ou portrait clair, ou testez notre visage exemple. Notre détecteur cadre votre visage et crée votre guide complet.",
        btnCamera: "Webcam Live",
        btnUpload: "Importer Photo",
        btnSample: "Essayer l'Exemple",
        dropTitle: "Déposez un Selfie ou Lancez la Caméra",
        dropSub: "Fonctionne même avec un grand arrière-plan—gardez le visage centré sous une bonne lumière.",
        captureBtn: "Capturer et Analyser",
        stopCamBtn: "Arrêter Caméra",
        privacy: "Tout est analysé dans votre navigateur. Votre photo ne quitte jamais votre appareil.",
        invalidTag: "VALIDATION BLOQUÉE",
        invalidMsg: "Image Non Valide : Veuillez importer ou scanner uniquement une photo claire d'un visage ou d'une peau humaine.",
        reasonDark: "L'image est trop sombre ou couverte. Essayez avec plus de lumière.",
        reasonBright: "L'image est surexposée pour bien voir la peau.",
        reasonBlank: "Aucun trait du visage ni texture de peau détecté—surface vide ou uniforme.",
        reasonNoSkin: "Aucun visage humain ni peau naturelle détecté au centre de l'image.",
        reasonLandscape: "Cette photo ressemble à un paysage plutôt qu'à un portrait humain.",
        reasonClutter: "Ceci ressemble à un objet, un animal ou une capture de texte plutôt qu'à un visage humain.",
        idleBadge: "PRÊT POUR LE SCAN",
        idleTitle: "Ce Que Révèle Votre Scan",
        idleDesc: "Dès qu'un visage est verrouillé dans la zone centrale, DERMA-NOVA crée votre bilan :",
        idleItem1: "<strong>Type de Peau :</strong> Sèche, Grasse, Équilibrée ou Sensible.",
        idleItem2: "<strong>Hydratation & Barrière :</strong> Score clair sur 100.",
        idleItem3: "<strong>Sélection CeraVe & Repas :</strong> Soins adaptés + Quoi Manger et Éviter.",
        verifiedBadge: "Visage Humain Verrouillé & Vérifié",
        resultTitle: "Votre Plan Complet en 4 Piliers",
        scanAgain: "Nouveau Scan",
        pillarAll: "Les 4 Piliers",
        pillar1Tab: "1. Peau & Mélanine",
        pillar2Tab: "2. Routine AM & PM",
        pillar3Tab: "3. Alimentation",
        pillar4Tab: "4. Yoga Facial",
        pillar1Head: "PILIER 1 • PROFIL PEAU & MÉLANINE",
        pillar2Head: "PILIER 2 • ROUTINE CERAVE COMPLÈTE MATIN & SOIR",
        pillar3Head: "PILIER 3 • CARTE ALIMENTATION PERSONNALISÉE",
        pillar4Head: "PILIER 4 • VOTRE ROUTINE YOGA FACIAL 5 MIN",
        amBoxTitle: "☀ Matin (AM)",
        pmBoxTitle: "☾ Soir (PM)",
        openYogaBtn: "Ouvrir la Posture →",
        metricType: "Type de Peau",
        metricHydration: "Hydratation",
        metricBarrier: "Barrière Cutanée",
        recRoutineTitle: "Routine CeraVe Recommandée",
        dietCardTitle: "Quoi Manger et Limiter Pour Votre Peau",
        eatLabel: "✓ Privilégier",
        avoidLabel: "✕ Limiter",
        applyRoutineBtn: "Voir Ma Routine Quotidienne",
        fullDietBtn: "Guide Complet Alimentation →",
        laserStep1: "Analyse du portrait central...",
        laserStep2: "Mesure hydratation et sébum...",
        laserStep3: "Préparation soins & alimentation...",
        camError: "Caméra inaccessible. Autorisez l'accès ou importez un selfie.",
        faceLockedTag: "VISAGE VERROUILLÉ",
        types: {
          oily: "Grasse / Zone T Brillante",
          dry: "Sèche et Déshydratée",
          sensitive: "Sensible avec Rougeurs",
          balanced: "Équilibrée / Mixte"
        },
        barriers: {
          strong: "Forte et Apaisée",
          moderate: "Besoin d'Hydratation",
          stressed: "Besoin de Réparation Douce"
        },
        summaries: {
          oily: "Votre front et votre nez brillent un peu plus. Un gel moussant doux et un soin sans huile gardent les pores nets.",
          dry: "Votre peau paraît un peu sèche. Appliquez des céramides sur peau humide pour retenir l'eau toute la journée.",
          sensitive: "De légères rougeurs sont visibles. Évitez les gommages abrasifs et préférez une crème apaisante aux céramides.",
          balanced: "Votre peau semble bien équilibrée. Continuez avec un nettoyage doux, une crème légère et un SPF 50."
        }
      },
      issues: {
        kicker: "AIDE QUOTIDIENNE",
        title: "Problèmes de Peau & Solutions CeraVe",
        subtitle: "Choisissez votre préoccupation principale. Comprenez la cause simplement et cochez votre routine du jour.",
        filterAll: "Tout Voir",
        filterFace: "Visage & Pores",
        filterBarrier: "Sécheresse & Rougeurs",
        filterScalp: "Cuir Chevelu",
        tapHint: "Voir les étapes →",
        whyLabel: "Pourquoi cela arrive :",
        productsHeading: "Produits CeraVe Recommandés",
        morningTitle: "Routine du Matin (AM)",
        nightTitle: "Routine du Soir (PM)",
        applyBtn: "Charger dans le Suivi Ci-Dessous",
        stepPrefix: "Étape"
      },
      routine: {
        kicker: "LISTE MATIN & SOIR",
        title: "Suivi Quotidien en 3 Étapes",
        goalBalanced: "Soin Équilibré",
        goalOily: "Grasse & Boutons",
        goalDry: "Sèche & Tiraillements",
        goalSensitive: "Rougeurs & Douceur",
        amTab: "Matin (Protéger)",
        pmTab: "Soir (Réparer)",
        progressHint: "{done} sur 3 étapes complétées aujourd'hui",
        progressAllDone: "3 étapes terminées ! Votre barrière cutanée est protégée."
      },
      vitamins: {
        kicker: "GUIDE INGRÉDIENTS",
        title: "Vitamines & Sérums Expliqués Simplement",
        subtitle: "Comprenez le rôle de chaque actif, quand l'appliquer et comment les associer sans irriter votre peau.",
        pairBadge: "TESTEUR D'ASSOCIATION",
        pairTitle: "Puis-je Associer Ces Deux Actifs ?",
        pairSub: "Choisissez deux ingrédients pour savoir s'ils se complètent ou s'utilisent à des moments différents."
      },
      diet: {
        kicker: "NUTRITION DE LA PEAU",
        title: "Alimentation & Beauté Quotidienne",
        subtitle: "Votre assiette nourrit aussi votre peau. Choisissez un objectif pour voir quoi privilégier ou limiter.",
        goalAll: "Tous les Objectifs",
        goalAcne: "Réduire les Boutons",
        goalDry: "Hydratation Intense",
        goalGlow: "Éclat & Taches",
        goalCalm: "Apaiser Rougeurs",
        eatBadge: "À PRIVILÉGIER",
        eatTitle: "Aliments Amis de Votre Peau",
        avoidBadge: "AVEC MODÉRATION",
        avoidTitle: "Aliments Pouvant Déclencher Boutons ou Sécheresse",
        waterTitle: "Compteur d'Hydratation Quotidien",
        waterDesc: "Visez 8 verres d'eau par jour pour aider la peau à rester souple.",
        glassesUnit: "verres"
      },
      yoga: {
        kicker: "ÉCLAT NATUREL & DRAINAGE",
        title: "Yoga Facial & Exercices de Peau",
        subtitle: "Des mouvements doux chaque jour stimulent l'oxygénation et dégonflent les traits. Commencez toujours avec des mains propres et un peu de crème.",
        postureLabel: "Installation Posture :",
        stepsLabel: "Étapes Guidées :",
        startBtn: "Lancer Minuteur 60s",
        pauseBtn: "Pause",
        resumeBtn: "Reprendre",
        doneCue: "Bravo ! Posture terminée.",
        readyCue: "Prêt à commencer",
        readySub: "Minuteur guidé respiration & maintien 60s"
      },
      footer: {
        brandDesc: "Rendre le soin quotidien de la peau simple, clair et fondé sur la science pour tous—avec 3 Céramides Essentiels.",
        builtByTag: "CONÇU PAR",
        teamName: "Created & Engineered by Team TechPhantom",
        leadName: "Lead Architect: Vineet Mishra",
        navHeading: "Navigation Rapide",
        resourcesHeading: "Ressources Santé & Dermatologie Officielles",
        linkWho: "Organisation Mondiale de la Santé (OMS)",
        linkAad: "American Academy of Dermatology (AAD)",
        linkIadvl: "Association Indienne des Dermatologues (IADVL)",
        linkMohfw: "Ministère de la Santé (MoHFW Inde)",
        linkCerave: "Guide Officiel des Produits CeraVe",
        disclaimer: "<strong>Avis Médical :</strong> DERMA-NOVA propose des conseils quotidiens de soin cosmétique et ne remplace en aucun cas l'avis d'un médecin ou d'un dermatologue."
      },
      chat: {
        subtitle: "Assistant Santé de la Peau & Nutrition",
        orbLabel: "Phantom AI",
        placeholder: "Posez une question sur peau, sérums ou repas...",
        greeting: "Bonjour ! Je suis Phantom AI. Posez-moi vos questions simplement sur les soins de la peau, les routines CeraVe, les sérums, le yoga facial ou l'alimentation saine !",
        chips: [
          "Comment calmer les boutons ?",
          "Puis-je associer Vitamine C et Niacinamide ?",
          "Quels aliments pour peau grasse ?",
          "Ma peau tire après le lavage"
        ],
        refusal: "Je suis Phantom AI, spécialiste dédié à la santé et au bien-être de la peau. Je peux uniquement vous aider sur les soins, routines, sérums, yoga facial et nutrition cutanée—posez-moi toute question sur votre peau !"
      }
    }
  };

  /* ------------------------------------------------------------------------
     3. 3 ESSENTIAL CERAMIDES TELEMETRY DATA
     ------------------------------------------------------------------------ */
  const CERAMIDE_TELEMETRY = {
    eop: {
      title: {
        en: "Ceramide 1 (EOP) — Shield Builder",
        hi: "सेरामाइड 1 (EOP) — सुरक्षा कवच",
        bho: "सेरामाइड 1 (EOP) — सुरक्षा परत",
        es: "Ceramida 1 (EOP) — Escudo Externo",
        fr: "Céramide 1 (EOP) — Bouclier Externe"
      },
      desc: {
        en: "Locks in moisture & strengthens the outer shield so dry air and pollution stay out.",
        hi: "नमी को अंदर बंद रखता है और बाहरी सुरक्षा परत को मज़बूत बनाता है।",
        bho: "नमी भीतर बांध के रखेला आ बाहरी सुरक्षा कवच मजबूत बनावेला।",
        es: "Retiene la hidratación y fortalece la barrera externa de la piel.",
        fr: "Retient l'hydratation et renforce le bouclier externe de la peau."
      }
    },
    np: {
      title: {
        en: "Ceramide 3 (NP) — Calm & Hydration",
        hi: "सेरामाइड 3 (NP) — लाली व सूखापन शांत",
        bho: "सेरामाइड 3 (NP) — जलन आ सूखापन शांत",
        es: "Ceramida 3 (NP) — Calma Rápida",
        fr: "Céramide 3 (NP) — Apaisement Rapide"
      },
      desc: {
        en: "Calms dryness, redness & irritation fast while keeping sensitive cheeks comfortable.",
        hi: "रूखापन, लाली और जलन को तेजी से शांत कर त्वचा को आराम देता है।",
        bho: "सूखापन, लाली आ जलन के जल्दी शांत कर के चेहरा के आराम देला।",
        es: "Calma rápidamente la sequedad, rojez e irritación en piel sensible.",
        fr: "Calme rapidement sécheresse, rougeurs et irritations."
      }
    },
    ap: {
      title: {
        en: "Ceramide 6-II (AP) — Smooth Texture",
        hi: "सेरामाइड 6-II (AP) — चिकनी त्वचा",
        bho: "सेरामाइड 6-II (AP) — चिकन त्वचा",
        es: "Ceramida 6-II (AP) — Textura Suave",
        fr: "Céramide 6-II (AP) — Grain Lissé"
      },
      desc: {
        en: "Gently smooths rough, uneven skin texture without harsh scrubbing or stinging.",
        hi: "बिना रगड़े खुरदरी और असमान त्वचा को धीरे-धीरे चिकना बनाता है।",
        bho: "बिना रगड़ले खुरदुरा त्वचा के धीरे-धीरे मुलायम आ चिकन बनावेला।",
        es: "Suaviza la textura áspera sin exfoliantes fuertes ni ardor.",
        fr: "Lisse la texture rugueuse en douceur sans agresser."
      }
    },
    mve: {
      title: {
        en: "MVE Delivery Tech — 24H Release",
        hi: "MVE डिलीवरी तकनीक — 24 घंटे नमी",
        bho: "MVE तकनीक — 24 घंटा नमी",
        es: "Tecnología MVE — Liberación 24H",
        fr: "Technologie MVE — Diffusion 24H"
      },
      desc: {
        en: "Releases hydration continuously for 24 hours layer by layer instead of drying out quickly.",
        hi: "एक साथ उड़ने के बजाय पूरे 24 घंटे धीरे-धीरे नमी छोड़ती रहती है।",
        bho: "पूरा 24 घंटा धीरे-धीरे लगातार नमी छोड़त रहेला।",
        es: "Libera hidratación de forma continua durante 24 horas capa a capa.",
        fr: "Libère l'hydratation en continu pendant 24 heures couche par couche."
      }
    }
  };

  /* ------------------------------------------------------------------------
     4. SCAN DIET RECOMMENDATIONS (MAPPED TO SKIN TYPE)
     ------------------------------------------------------------------------ */
  const SCAN_DIET_MAP = {
    oily: {
      eat: {
        en: ["Pumpkin seeds & lentils (zinc calms excess oil)", "Cucumber, tomatoes & green tea", "Berries & oranges for clean skin repair"],
        hi: ["कद्दू के बीज और दालें (तेल संतुलित करें)", "खीरा, टमाटर और ग्रीन टी", "जामुन, संतरा और ताजे फल"],
        bho: ["कोहड़ा के बिया आ दाल", "खीरा, टमाटर आ ग्रीन टी", "संतरा आ ताजा फल"],
        es: ["Semillas de calabaza y lentejas (zinc)", "Pepino, tomate y té verde", "Frutos rojos y cítricos"],
        fr: ["Graines de courge et lentilles (zinc)", "Concombre, tomate et thé vert", "Baies et agrumes frais"]
      },
      avoid: {
        en: ["Sugary sodas & pastries (trigger oil spikes)", "Deep-fried fast food", "Excess skim milk if breakouts flare"],
        hi: ["मीठे कोल्ड ड्रिंक्स व मिठाइयां", "ज्यादा तला-भुना जंक फूड", "अधिक शुगर वाले स्नैक्स"],
        bho: ["मीठ कोल्ड ड्रिंक आ मिठाई", "बेसी तलाल फास्ट फूड", "मीठ पैकेट वाला सामान"],
        es: ["Refrescos azucarados y bollería", "Frituras pesadas", "Exceso de lácteos descremados"],
        fr: ["Sodas sucrés et pâtisseries", "Fritures grasses", "Excès de sucre raffiné"]
      }
    },
    dry: {
      eat: {
        en: ["Walnuts, flaxseeds & fatty fish (Omega-3)", "Avocado, olive oil & sweet potatoes", "Watermelon, cucumber & coconut water"],
        hi: ["अखरोट, अलसी के बीज और ओमेगा-3", "एवोकाडो, जैतून का तेल व शकरकंद", "तरबूज, खीरा और नारियल पानी"],
        bho: ["अखरोट, तीसी आ देसी फल", "नारियल पानी आ खीरा", "शकरकंद आ हरी सब्जी"],
        es: ["Nueces, chía y salmón (Omega-3)", "Aguacate, aceite de oliva y batata", "Sandía, pepino y agua de coco"],
        fr: ["Noix, graines de lin et saumon (Oméga-3)", "Avocat, huile d'olive et patate douce", "Concombre et eau de coco"]
      },
      avoid: {
        en: ["Very salty packaged chips & snacks", "Too much caffeine without extra water", "Skipping healthy fats in daily meals"],
        hi: ["बहुत ज्यादा नमकीन पैकेट चिप्स", "बिना पानी के अत्यधिक चाय-कॉफी", "भोजन में स्वस्थ फैट्स की कमी"],
        bho: ["बेसी नून वाला चिप्स-नमकीन", "बिना पानी के ज्यादा चाय-कॉफी", "सूखल तला-भुना खाना"],
        es: ["Snacks muy salados de bolsa", "Exceso de cafeína sin agua", "Dietas sin grasas saludables"],
        fr: ["Snacks très salés", "Excès de caféine sans eau", "Manque de bons acides gras"]
      }
    },
    sensitive: {
      eat: {
        en: ["Plain yogurt & fermented foods (calm gut-skin)", "Spinach, broccoli & carrots", "Chamomile or green tea & omega-rich seeds"],
        hi: ["ताजा दही व प्रोबायोटिक भोजन", "पालक, ब्रोकली और गाजर", "ग्रीन टी व अलसी/अखरोट"],
        bho: ["ताजा दही आ मट्ठा", "पालक, गाजर आ हरी साग", "अखरोट आ हल्का गरम चाय"],
        es: ["Yogur natural y kéfir", "Espinacas, brócoli y zanahoria", "Té verde y semillas de chía"],
        fr: ["Yaourt nature et aliments fermentés", "Épinards, brocoli et carottes", "Thé vert et graines de chia"]
      },
      avoid: {
        en: ["Very spicy chili meals if flushing happens", "Alcohol & hot sugary beverages", "Highly processed artificial snacks"],
        hi: ["अत्यधिक तीखा और मसालेदार भोजन", "शराब और बहुत गर्म मीठे पेय", "अति-प्रोसेस्ड पैकेट स्नैक्स"],
        bho: ["बहुत तेज मिरचाई आ मसाला", "बहुत गरम या मीठ पेय", "पैकेट वाला तला सामान"],
        es: ["Comidas muy picantes si hay rubor", "Alcohol y bebidas muy calientes", "Ultraprocesados con aditivos"],
        fr: ["Plats très épicés si rougeurs", "Alcool et boissons brûlantes", "Produits ultra-transformés"]
      }
    },
    balanced: {
      eat: {
        en: ["Colorful fruits & berries every day", "Leafy greens, carrots & nuts", "8 glasses of water & lean protein"],
        hi: ["रोज़ रंग-बिरंगे फल और जामुन", "हरी पत्तेदार सब्जियां, गाजर व मेवे", "8 गिलास पानी और संतुलित प्रोटीन"],
        bho: ["रोज ताजा फल आ हरी सब्जी", "गाजर, साग आ मुट्ठी भर मेवा", "दिन भर में 8 गिलास पानी"],
        es: ["Frutas de colores y bayas diarias", "Verduras verdes, zanahoria y nueces", "8 vasos de agua y proteína magra"],
        fr: ["Fruits colorés et baies chaque jour", "Légumes verts, carottes et noix", "8 verres d'eau et protéines"]
      },
      avoid: {
        en: ["Late-night heavy sugar snacks", "Skipping meals & dehydration", "Ultra-salty instant noodles every day"],
        hi: ["देर रात भारी मीठे स्नैक्स", "पानी कम पीना और भोजन छोड़ना", "रोज़ अधिक नमक वाला इंस्टेंट फूड"],
        bho: ["रात में देर से मीठ खाना", "कम पानी पियल", "रोज बेसी नून वाला पैकेट खाना"],
        es: ["Dulces pesados tarde en la noche", "Deshidratación y saltar comidas", "Fideos instantáneos muy salados"],
        fr: ["Sucreries tard le soir", "Déshydratation et repas sautés", "Plats instantanés très salés"]
      }
    }
  };

  /* ------------------------------------------------------------------------
     5. SKIN ISSUES KNOWLEDGE BASE & DAILY ROUTINE DATA
     ------------------------------------------------------------------------ */
  const SKIN_ISSUES = [
    {
      id: "acne",
      category: "face",
      routineGoal: "oily",
      icon: `<svg class="icon-md" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><circle cx="9.5" cy="9.5" r="1.3" fill="currentColor"/><circle cx="14.8" cy="12.5" r="1.5" fill="currentColor"/><circle cx="10.5" cy="15.5" r="1" fill="currentColor"/></svg>`,
      title: { en: "Pimples & Oily Skin (Acne)", hi: "पिंपल्स और तैलीय त्वचा", bho: "पिंपल्स आ तैलीय चेहरा", es: "Granos y Piel Grasa", fr: "Boutons & Peau Grasse" },
      why: {
        en: "Extra skin oil and dead skin cells clog your pores, letting bacteria cause swollen red bumps.",
        hi: "अतिरिक्त तेल और मृत कोशिकाएं रोमछिद्रों को बंद कर देती हैं, जिससे लाल दाने और पिंपल्स बनते हैं।",
        bho: "बेसी तेल आ गंदगी रोमछिद्र बंद कर देला, जेकरा से लाल दाना आ पिंपल्स निकलेला।",
        es: "El exceso de grasa y células muertas tapan los poros y causan granitos rojos.",
        fr: "L'excès de sébum et les cellules mortes bouchent les pores, provoquant de petits boutons."
      },
      products: [
        { role: { en: "Cleanse", hi: "सफाई", bho: "धोए खातिर", es: "Limpiar", fr: "Nettoyer" }, name: "CeraVe Foaming Cleanser", note: { en: "Removes extra oil without drying out your skin.", hi: "त्वचा को रूखा किए बिना अतिरिक्त तेल हटाता है।", bho: "चेहरा बिना सुखवले फालतू तेल हटावेला।", es: "Elimina el exceso de grasa sin resecar.", fr: "Retire l'excès de sébum sans dessécher." } },
        { role: { en: "Treat", hi: "उपचार", bho: "इलाज", es: "Tratar", fr: "Traiter" }, name: "CeraVe Blemish Control Gel", note: { en: "Gently clears clogged pores with 2% salicylic acid.", hi: "2% सैलिसिलिक एसिड से बंद रोमछिद्र साफ करता है।", bho: "बंद रोमछिद्र साफ करेला आ दाना कम करेला।", es: "Destapa poros con ácido salicílico suave.", fr: "Désincruste les pores en douceur." } },
        { role: { en: "Hydrate & SPF", hi: "नमी व SPF", bho: "नमी आ SPF", es: "Hidratar y SPF", fr: "Hydrater & SPF" }, name: "CeraVe Oil Control Gel-Cream / AM SPF 50", note: { en: "Light matte moisture with 3 Essential Ceramides.", hi: "3 सेरामाइड्स के साथ हल्की और मैट नमी देता है।", bho: "बिना चिपचिप के हल्का नमी आ धूप से बचावेला।", es: "Hidratación ligera sin brillo y protección solar.", fr: "Hydratation mate légère et protection solaire." } }
      ],
      amSteps: {
        en: [["Wash for 30 Seconds", "Massage CeraVe Foaming Cleanser onto wet skin with cool water, then rinse gently."], ["Light Oil-Free Moisture", "Apply a pea-sized drop of light moisturizer while skin is slightly damp."], ["Shield With SPF 50", "Spread 2 finger-lengths of CeraVe AM SPF 50 so acne marks don't darken."]],
        hi: [["30 सेकंड धोएं", "गीले चेहरे पर CeraVe Foaming Cleanser से 30 सेकंड हल्की मसाज करें और धो लें।"], ["हल्की नमी दें", "हल्की गीली त्वचा पर मटर के दाने जितनी ऑयल-फ्री क्रीम लगाएं।"], ["SPF 50 लगाएं", "दो उंगलियों की मात्रा में CeraVe AM SPF 50 लगाएं ताकि निशान काले न हों।"]],
        bho: [["30 सेकंड धोईं", "भीजल चेहरा पर CeraVe Foaming Cleanser से हल्का मल के धो लीं।"], ["हल्का क्रीम लगाईं", "हल्का गीला त्वचा पर मटर के दाना भर मॉइस्चराइजर लगाईं।"], ["SPF 50 से बचाईं", "दु अंगुरी भर CeraVe AM SPF 50 लगाईं ताकि दाग करिया ना पड़े।"]],
        es: [["Lava 30 Segundos", "Masajea CeraVe Foaming Cleanser sobre piel mojada y enjuaga."], ["Hidratación Ligera", "Aplica una gota tamaño guisante de gel-crema en piel húmeda."], ["Protege con SPF 50", "Usa dos dedos de CeraVe AM SPF 50 para evitar marcas oscuras."]],
        fr: [["Lavez 30 Secondes", "Massez CeraVe Gel Moussant sur peau mouillée puis rincez."], ["Hydratation Légère", "Appliquez une noisette de soin léger sur peau humide."], ["Protégez avec SPF 50", "Étalez deux doigts de CeraVe AM SPF 50 contre les marques."]]
      },
      pmSteps: {
        en: [["Clean Away Sweat & Dirt", "Wash gently for 30 seconds with Foaming Cleanser before bed."], ["Thin Layer on Breakouts", "Put a pea-sized amount of Blemish Control Gel over oily spots."], ["Lock Comfort Overnight", "Pat on a thin layer of ceramide lotion so skin repairs smoothly."]],
        hi: [["दिनभर की धूल साफ करें", "सोने से पहले 30 सेकंड Foaming Cleanser से चेहरा धोएं।"], ["दाने वाले हिस्से पर जेल", "पिंपल्स वाली जगह पर मटर भर Blemish Control Gel लगाएं।"], ["रातभर मरम्मत", "ऊपर से हल्का सेरामाइड लोशन लगाएं।"]],
        bho: [["रात के सफाई", "सूते से पहिले Foaming Cleanser से 30 सेकंड धोईं।"], ["दाना पर जेल लगाईं", "जहां पिंपल्स बा ओजा मटर भर Blemish Control Gel लगाईं।"], ["रात भर आराम", "हल्का सेरामाइड लोशन लगा के सूतीं।"]],
        es: [["Limpia el Día", "Lava suavemente 30 segundos con Foaming Cleanser antes de dormir."], ["Capa Fina en Granos", "Aplica un toque de Blemish Control Gel en zonas con granitos."], ["Repara de Noche", "Termina con loción ligera de ceramidas."]],
        fr: [["Nettoyez le Soir", "Lavez 30 secondes avec le Gel Moussant avant de dormir."], ["Soin Ciblé", "Appliquez une fine couche de Blemish Control Gel sur les boutons."], ["Réparez la Nuit", "Terminez par une lotion légère aux céramides."]]
      }
    },
    {
      id: "dry",
      category: "barrier",
      routineGoal: "dry",
      icon: `<svg class="icon-md" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/><path d="M9 14l2 2 4-4"/></svg>`,
      title: { en: "Dry, Flaky & Tight Skin", hi: "रूखी, पपड़ीदार व खिंची त्वचा", bho: "सूखल, फटल आ खिंचल त्वचा", es: "Piel Seca y Tirante", fr: "Peau Sèche & Qui Tire" },
      why: {
        en: "Your skin lacks water and natural oils, leaving tiny cracks where moisture escapes fast.",
        hi: "आपकी त्वचा में पानी और प्राकृतिक नमी की कमी हो गई है, जिससे नमी जल्दी उड़ जाती है।",
        bho: "रउरा त्वचा में पानी आ चिकनाई कम हो गइल बा, जेकरा से नमी जल्दी सूख जाला।",
        es: "A tu piel le falta agua y lípidos naturales, dejando escapar la humedad rápido.",
        fr: "Votre peau manque d'eau et de lipides protecteurs, laissant l'hydratation s'échapper."
      },
      products: [
        { role: { en: "Gentle Wash", hi: "कोमल धुलाई", bho: "नरम धुलाई", es: "Limpieza Suave", fr: "Nettoyage Doux" }, name: "CeraVe Hydrating Cleanser", note: { en: "Creamy non-foaming wash that leaves skin soft, never tight.", hi: "बिना झाग वाला क्रीमी वॉश जो त्वचा को नरम रखता है।", bho: "बिना झाग के क्रीमी वॉश जवन चेहरा मुलायम रखेला।", es: "Limpiador cremoso sin espuma que deja la piel suave.", fr: "Crème lavante sans mousse qui laisse la peau souple." } },
        { role: { en: "Deep Moisture", hi: "गहरी नमी", bho: "गहरा नमी", es: "Hidratación Profunda", fr: "Nutrition Intense" }, name: "CeraVe Moisturising Cream (3 Essential Ceramides)", note: { en: "Rich cream that seals hydration for 24 hours.", hi: "गाढ़ी क्रीम जो 24 घंटे नमी को लॉक रखती है।", bho: "गाढ़ क्रीम जवन 24 घंटा तक नमी बांध के रखेला।", es: "Crema rica que sella la hidratación 24 horas.", fr: "Crème riche qui maintient l'hydratation 24 heures." } },
        { role: { en: "Day Shield", hi: "दिन की सुरक्षा", bho: "दिन के बचाव", es: "Escudo Solar", fr: "Soin Jour SPF" }, name: "CeraVe AM Facial Moisturising Lotion SPF 50", note: { en: "Moisturizes and blocks drying UV rays in one step.", hi: "एक साथ नमी और तेज धूप से सुरक्षा देता है।", bho: "नमी देला आ धूप से बचावेला।", es: "Hidrata y protege del sol seco.", fr: "Hydrate et protège des UV." } }
      ],
      amSteps: {
        en: [["Creamy Wash or Water Rinse", "Use CeraVe Hydrating Cleanser with lukewarm water for 20–30 seconds."], ["Seal While Damp", "Within 60 seconds, smooth a pea-sized scoop of Moisturising Cream onto damp skin."], ["Protect From Sun Dryness", "Finish with 2 fingers of CeraVe AM SPF 50."]],
        hi: [["क्रीमी वॉश या सादा पानी", "गुनगुने पानी से 20–30 सेकंड CeraVe Hydrating Cleanser से धोएं।"], ["गीली त्वचा पर क्रीम", "1 मिनट के अंदर हल्की नम त्वचा पर Moisturising Cream लगाएं।"], ["धूप से बचाएं", "बाहर जाने से पहले CeraVe AM SPF 50 लगाएं।"]],
        bho: [["नरम धुलाई", "गुनगुना पानी आ CeraVe Hydrating Cleanser से 20–30 सेकंड धोईं।"], ["भीजल रहे तभी क्रीम", "तुरंत हल्का गीला चेहरा पर Moisturising Cream लगाईं।"], ["धूप से सुरक्षा", "बाहर जाए से पहिले CeraVe AM SPF 50 लगाईं।"]],
        es: [["Limpieza Cremosa", "Lava 20–30 segundos con Hydrating Cleanser y agua tibia."], ["Sella en Piel Húmeda", "Aplica Moisturising Cream dentro de 60 segundos."], ["Protege del Sol", "Finaliza con dos dedos de CeraVe AM SPF 50."]],
        fr: [["Nettoyage Doux", "Utilisez la Crème Lavante Hydratante à l'eau tiède 20–30 secondes."], ["Scellez sur Peau Humide", "Appliquez la Crème Hydratante dans la minute."], ["Bouclier Solaire", "Terminez par deux doigts de CeraVe AM SPF 50."]]
      },
      pmSteps: {
        en: [["Gentle Evening Cleanse", "Wash away dust with Hydrating Cleanser and pat softly."], ["Generous Ceramide Layer", "Massage Moisturising Cream over dry cheeks and forehead."], ["Extra Balm on Flaky Spots", "Tap a tiny extra dab on rough nose/chin patches before sleep."]],
        hi: [["रात की कोमल सफाई", "Hydrating Cleanser से धूल साफ करें।"], ["सेरामाइड क्रीम की परत", "सूखे गाल व माथे पर Moisturising Cream लगाएं।"], ["पपड़ी पर थोड़ा और", "नाक या ठोड़ी के रूखे हिस्सों पर थोड़ा और लगाएं।"]],
        bho: [["रात के नरम सफाई", "Hydrating Cleanser से चेहरा साफ करीं।"], ["क्रीम लगाईं", "सूखल गाल आ माथा पर Moisturising Cream लगाईं।"], ["फटल जगह पर तनी अउर", "सूते से पहिले नाक/ठोड़ी पर तनी अउर लगाईं।"]],
        es: [["Limpieza Suave Nocturna", "Retira el polvo con Hydrating Cleanser."], ["Capa Rica de Ceramidas", "Masajea Moisturising Cream por mejillas y frente."], ["Refuerzo Nocturno", "Añade un poco extra en zonas con escamas."]],
        fr: [["Nettoyage du Soir", "Nettoyez avec la Crème Lavante et tamponnez."], ["Couche Riche", "Massez la Crème Hydratante sur les zones sèches."], ["Soin Ciblé", "Ajoutez une touche supplémentaire avant de dormir."]]
      }
    },
    {
      id: "darkspots",
      category: "face",
      routineGoal: "balanced",
      icon: `<svg class="icon-md" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><path d="M12 1v2"/><path d="M12 21v2"/><path d="M4.22 4.22l1.42 1.42"/><path d="M18.36 18.36l1.42 1.42"/><path d="M1 12h2"/><path d="M21 12h2"/></svg>`,
      title: { en: "Dark Spots & Sun Tanning", hi: "काले धब्बे व सन टैनिंग", bho: "करिया दाग आ धूप के झुलसन", es: "Manchas Oscuras y Sol", fr: "Taches Brunes & Bronzage" },
      why: {
        en: "Sun exposure or old pimple marks trigger extra skin pigment that settles into uneven dark patches.",
        hi: "तेज धूप या पुराने पिंपल्स के कारण त्वचा ज़्यादा रंग बनाती है, जिससे काले दाग बन जाते हैं।",
        bho: "तेज धूप या पुरान पिंपल्स से त्वचा में बेसी रंग बन जाला, जेहसे करिया दाग दिखला।",
        es: "El sol o marcas antiguas activan exceso de pigmento formando manchas oscuras.",
        fr: "Le soleil ou d'anciennes marques stimulent un excès de pigment qui forme des taches."
      },
      products: [
        { role: { en: "Daily Wash", hi: "फेसवॉश", bho: "रोज के धुलाई", es: "Limpiador", fr: "Nettoyant" }, name: "CeraVe Hydrating Cream-to-Foam Cleanser", note: { en: "Cleanly removes sunscreen and grime without harsh scrubbing.", hi: "बिना रगड़े सनस्क्रीन और गंदगी आसानी से हटाता है।", bho: "बिना रगड़ले सनस्क्रीन आ मैल साफ करेला।", es: "Retira protector solar sin frotar.", fr: "Retire l'écran solaire sans agresser." } },
        { role: { en: "Night Fade", hi: "रात में निखार", bho: "रात में दाग हल्का", es: "Atenuar Noche", fr: "Lissage Nuit" }, name: "CeraVe Resurfacing Retinol Serum", note: { en: "Gently renews uneven marks and smooths tone at night.", hi: "रात में पुराने दाग-धब्बों को धीरे-धीरे हल्का करता है।", bho: "रात में पुरान दाग के धीरे-धीरे हल्का करेला।", es: "Suaviza marcas oscuras de noche.", fr: "Estompe les marques pendant la nuit." } },
        { role: { en: "Morning Must-Have", hi: "सुबह जरूरी", bho: "सुबह सबसे जरूरी", es: "Esencial AM", fr: "Essentiel Matin" }, name: "CeraVe AM Facial Moisturising Lotion SPF 50", note: { en: "Stops existing spots from getting darker in daylight.", hi: "धब्बों को और गहरा होने से रोकता है।", bho: "दिन के उजाला में दाग अउर करिया होखे से रोकेला।", es: "Evita que las manchas se oscurezcan.", fr: "Empêche les taches de foncer." } }
      ],
      amSteps: {
        en: [["Gentle Morning Cleanse", "Wash for 30 seconds with Cream-to-Foam Cleanser and pat dry."], ["Even Comfort Layer", "Smooth a light ceramide lotion if cheeks feel dry."], ["Generous SPF 50 Every Morning", "Apply 2 finger-lengths of CeraVe AM SPF 50—reapply every 3 hours outdoors."]],
        hi: [["सुबह की कोमल धुलाई", "Cream-to-Foam Cleanser से 30 सेकंड धोएं।"], ["हल्की नमी", "जरूरत हो तो हल्की सेरामाइड लोशन लगाएं।"], ["सुबह भरपूर SPF 50", "दो उंगलियों बराबर CeraVe AM SPF 50 लगाएं।"]],
        bho: [["सुबह नरम धुलाई", "Cream-to-Foam Cleanser से 30 सेकंड धोईं।"], ["हल्का नमी", "जरूरत पर हल्का लोशन लगाईं।"], ["सुबह बढ़िया से SPF 50", "दु अंगुरी भर CeraVe AM SPF 50 लगाईं।"]],
        es: [["Limpieza Suave AM", "Lava 30s con Cream-to-Foam Cleanser."], ["Base Hidratante", "Aplica loción ligera si hace falta."], ["SPF 50 Diario", "Usa dos dedos de CeraVe AM SPF 50 cada mañana."]],
        fr: [["Nettoyage Matin", "Lavez 30s avec le Nettoyant Crème-en-Mousse."], ["Confort Léger", "Ajoutez une fine couche de lotion si besoin."], ["SPF 50 Généreux", "Appliquez deux doigts de CeraVe AM SPF 50."]]
      },
      pmSteps: {
        en: [["Remove Sunscreen Fully", "Massage Cleanser for 30–40 seconds to lift daytime SPF."], ["Pea-Sized Retinol Serum (3–4 Nights/Week)", "Apply on dry skin, avoiding eyes."], ["Wrap With Ceramide Moisture", "Layer Moisturising Cream over top so skin stays calm."]],
        hi: [["सनस्क्रीन हटाएं", "30–40 सेकंड हल्के हाथों से धोएं।"], ["मटर भर रेटिनॉल (3–4 रात)", "सूखी त्वचा पर आंखों से बचाकर लगाएं।"], ["ऊपर से सेरामाइड क्रीम", "ऊपर से Moisturising Cream लगाएं।"]],
        bho: [["सनस्क्रीन हटाईं", "30–40 सेकंड हल्का हाथ से धोईं।"], ["रेटिनॉल (3–4 रात)", "सूखल चेहरा पर आंख बचा के मटर भर लगाईं।"], ["ऊपर से सेरामाइड क्रीम", "ऊपर से Moisturising Cream लगाईं।"]],
        es: [["Retira el SPF", "Masajea el limpiador 30–40 segundos."], ["Retinol Suave (3–4 Noches)", "Tamaño guisante sobre piel seca."], ["Sella con Ceramidas", "Cubre con Moisturising Cream."]],
        fr: [["Retirez le SPF", "Massez le nettoyant 30–40 secondes."], ["Sérum Rétinol (3–4 Soirs)", "Petit pois sur peau sèche, loin des yeux."], ["Enveloppez de Céramides", "Ajoutez la Crème Hydratante par-dessus."]]
      }
    },
    {
      id: "barrier",
      category: "barrier",
      routineGoal: "sensitive",
      icon: `<svg class="icon-md" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M12 8v4"/><path d="M12 16h.01"/></svg>`,
      title: { en: "Damaged Skin Barrier (Redness/Burning)", hi: "कमज़ोर स्किन बैरियर (लाली/जलन)", bho: "कमजोर स्किन परत (लाली/जलन)", es: "Barrera Dañada (Rojez/Ardor)", fr: "Barrière Fragilisée (Rougeurs)" },
      why: {
        en: "Over-washing, strong scrubs, or harsh actives stripped your skin's protective shield, leaving it raw and stingy.",
        hi: "ज़्यादा स्क्रब या तेज़ क्रीम से त्वचा की सुरक्षा परत छिल गई है, जिससे जलन और लाली होती है।",
        bho: "बेसी रगड़ला चाहे तेज क्रीम से सुरक्षा परत कमजोर हो गइल बा।",
        es: "Lavar en exceso o usar ácidos fuertes debilitó tu escudo natural.",
        fr: "Trop de gommages ou d'actifs forts ont fragilisé le bouclier cutané."
      },
      products: [
        { role: { en: "Zero-Sting Wash", hi: "बिना जलन सफाई", bho: "बिना जलन धुलाई", es: "Limpieza Cero Ardor", fr: "Nettoyage Apaisant" }, name: "CeraVe Hydrating Cleanser", note: { en: "Fragrance-free lotion texture that cleans without stripping.", hi: "बिना खुशबू वाला कोमल वॉश।", bho: "बिना खुशबू के नरम वॉश।", es: "Sin fragancia ni sulfatos.", fr: "Sans parfum ni savon." } },
        { role: { en: "Shield Rebuild", hi: "कवच मरम्मत", bho: "सुरक्षा मरम्मत", es: "Reconstruir Escudo", fr: "Réparer Bouclier" }, name: "CeraVe Moisturising Cream (3 Essential Ceramides)", note: { en: "Restores the exact skin lipids needed to calm redness.", hi: "लाली शांत करने वाले सेरामाइड्स लौटाता है।", bho: "लाली शांत करे वाला सेरामाइड्स देला।", es: "Repone lípidos para calmar la rojez.", fr: "Restaure les lipides apaisants." } },
        { role: { en: "Overnight Cocoon", hi: "रातभर सुरक्षा", bho: "रात भर आराम", es: "Bálsamo Protector", fr: "Baume Réparateur" }, name: "CeraVe Advanced Repair Balm", note: { en: "Locks out irritation on raw, stinging patches.", hi: "जलन वाले हिस्सों पर सुरक्षा परत बनाता है।", bho: "जलन वाला जगह पर सुरक्षा देला।", es: "Protege zonas irritadas de noche.", fr: "Protège les zones sensibles la nuit." } }
      ],
      amSteps: {
        en: [["Pause All Scrubs & Acids", "Rinse gently for 15 seconds with cool water or Hydrating Cleanser."], ["Thick Ceramide Comfort", "Press Moisturising Cream softly onto damp skin—don't rub hard."], ["Gentle Sun Protection", "Apply CeraVe AM SPF 50 so sun heat doesn't worsen redness."]],
        hi: [["स्क्रब बंद करें", "15 सेकंड Hydrating Cleanser से हल्के हाथ से धोएं।"], ["आरामदायक क्रीम", "थपथपाकर Moisturising Cream लगाएं।"], ["धूप से बचाव", "प्यार से CeraVe AM SPF 50 लगाएं।"]],
        bho: [["स्क्रब बंद करीं", "15 सेकंड Hydrating Cleanser से हल्का धोईं।"], ["नरम क्रीम", "थपथपा के Moisturising Cream लगाईं।"], ["धूप से बचाव", "आराम से CeraVe AM SPF 50 लगाईं।"]],
        es: [["Pausa Exfoliantes", "Lava 15s con Hydrating Cleanser."], ["Calma con Ceramidas", "Presiona Moisturising Cream sin frotar."], ["Protector Suave", "Aplica CeraVe AM SPF 50."]],
        fr: [["Stoppez Gommages", "Rincez 15s avec la Crème Lavante."], ["Apaisement Céramides", "Pressez la Crème Hydratante sans frotter."], ["Protection Douce", "Appliquez CeraVe AM SPF 50."]]
      },
      pmSteps: {
        en: [["Gentle 20-Second Wash", "Use lukewarm water and Hydrating Cleanser; pat dry softly."], ["Soothe With Moisturising Cream", "Apply a comforting layer across your whole face."], ["Seal Stinging Spots", "Dab a thin film of Advanced Repair Balm on red, stinging areas."]],
        hi: [["20 सेकंड धुलाई", "गुनगुने पानी व Hydrating Cleanser से धोएं।"], ["क्रीम से राहत", "पूरे चेहरे पर Moisturising Cream लगाएं।"], ["जलन पर बाम", "लाल गालों पर पतला Advanced Repair Balm लगाएं।"]],
        bho: [["20 सेकंड धुलाई", "गुनगुना पानी आ Hydrating Cleanser से धोईं।"], ["क्रीम से आराम", "पूरा चेहरा पर Moisturising Cream लगाईं।"], ["जलन पर बाम", "लाल जगह पर पतला Advanced Repair Balm लगाईं।"]],
        es: [["Lavado Suave 20s", "Usa Hydrating Cleanser con agua tibia."], ["Calma Total", "Cubre con Moisturising Cream."], ["Sella Zonas Rojas", "Pon Advanced Repair Balm en mejillas irritadas."]],
        fr: [["Lavage Doux 20s", "Nettoyez à l'eau tiède avec la Crème Lavante."], ["Couche Réconfortante", "Appliquez la Crème Hydratante."], ["Scellez Zones Sensibles", "Posez une touche de Baume Réparateur."]]
      }
    },
    {
      id: "dandruff",
      category: "scalp",
      routineGoal: "balanced",
      icon: `<svg class="icon-md" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3c-4 0-7 3-7 7 0 2.5 1.3 4.7 3.3 6l.7 5h6l.7-5c2-1.3 3.3-3.5 3.3-6 0-4-3-7-7-7z"/><path d="M9 21h6"/></svg>`,
      title: { en: "Dandruff & Itchy Scalp", hi: "डैंड्रफ और सिर में खुजली", bho: "रूसी आ माथा में खुजली", es: "Caspa y Picor Capilar", fr: "Pellicules & Cuir Chevelu" },
      why: {
        en: "Scalp oil imbalance lets yeast irritate the scalp skin, causing white flakes and itching.",
        hi: "सिर के तेल के असंतुलन से स्कैल्प में जलन होती है, जिससे सफेद पपड़ी और खुजली शुरू होती है।",
        bho: "माथा के तेल बिगड़ला से खोपड़ी में जलन होला, जेकरा से उजर रूसी आ खुजली होला।",
        es: "Un desequilibrio de grasa irrita el cuero cabelludo generando escamas blancas.",
        fr: "Un déséquilibre du sébum irrite le cuir chevelu, créant pellicules et démangeaisons."
      },
      products: [
        { role: { en: "Flake Control", hi: "रूसी नियंत्रण", bho: "रूसी कंट्रोल", es: "Control Caspa", fr: "Anti-Pelliculaire" }, name: "CeraVe Anti-Dandruff Hydrating Shampoo", note: { en: "Clears visible flakes while keeping hair soft with ceramides.", hi: "बालों को नरम रखते हुए डैंड्रफ साफ करता है।", bho: "बाल नरम रख के रूसी साफ करेला।", es: "Elimina la caspa visible sin resecar.", fr: "Élimine les pellicules avec douceur." } },
        { role: { en: "Scalp Comfort", hi: "स्कैल्प नमी", bho: "खोपड़ी आराम", es: "Confort Capilar", fr: "Soin Douceur" }, name: "CeraVe Anti-Dandruff Hydrating Conditioner", note: { en: "Locks moisture into lengths without clogging scalp pores.", hi: "बालों को मुलायम बनाता है और स्कैल्प हल्का रखता है।", bho: "बाल के नरम आ खोपड़ी के हल्का रखेला।", es: "Suaviza sin apelmazar la raíz.", fr: "Hydrate sans alourdir la racine." } },
        { role: { en: "Daily Habit", hi: "रोज़ की आदत", bho: "रोज के आदत", es: "Hábito Diario", fr: "Bon Geste" }, name: "Lukewarm Rinse & Fingertip Massage", note: { en: "Gentle circular fingertip massage (never nails!) protects scalp skin.", hi: "उंगलियों के पोरों से हल्की मसाज स्कैल्प सुरक्षित रखती है।", bho: "उंगली के पोर से मालिश खोपड़ी बचावेला।", es: "Masajear con yemas (nunca uñas).", fr: "Masser du bout des doigts, jamais les ongles." } }
      ],
      amSteps: {
        en: [["Wet Hair & Scalp Thoroughly", "Use warm (not scalding hot) water for 30 seconds before shampoo."], ["Massage & Wait 2 Minutes", "Work Anti-Dandruff Shampoo gently with fingertips and wait 2 minutes."], ["Condition Ends & Rinse Clean", "Apply Conditioner to lengths, wait 1 minute, and rinse completely."]],
        hi: [["बाल अच्छे से गीला करें", "गुनगुने पानी से 30 सेकंड सिर भिगोएं।"], ["मसाज कर 2 मिनट रुकें", "उंगलियों से शैंपू लगाकर 2 मिनट छोड़ें।"], ["कंडीशनर कर धो लें", "सिरों पर कंडीशनर लगाकर पूरा धो लें।"]],
        bho: [["बाल बढ़िया से भीजाईं", "गुनगुना पानी से 30 सेकंड खोपड़ी भीजाईं।"], ["मालिश कर 2 मिनट रुकीं", "उंगली से शैंपू लगा के 2 मिनट छोड़ दीं।"], ["कंडीशनर लगा के धोईं", "सिरा पर कंडीशनर लगा के धो लीं।"]],
        es: [["Moja Bien el Cabello", "Usa agua tibia 30 segundos."], ["Masajea 2 Minutos", "Aplica Anti-Dandruff Shampoo con las yemas y espera 2 min."], ["Acondiciona y Enjuaga", "Usa acondicionador en puntas y enjuaga bien."]],
        fr: [["Mouillez le Cuir Chevelu", "Eau tiède 30 secondes."], ["Massez 2 Minutes", "Massez le Shampooing du bout des doigts et attendez 2 min."], ["Rincez Bien", "Appliquez le soin sur les longueurs puis rincez."]]
      },
      pmSteps: {
        en: [["Keep Pillowcases Fresh", "Change pillowcases every 4–5 days so scalp oils don't build up."], ["Skip Heavy Scalp Oils Overnight", "Avoid thick oils that trap flakes."], ["Wash 3–4 Times Per Week", "Stay consistent with Anti-Dandruff Shampoo."]],
        hi: [["तकिए का कवर साफ रखें", "हर 4–5 दिन में कवर बदलें।"], ["रात में गाढ़े तेल से बचें", "भारी तेल स्कैल्प पर न लगाएं।"], ["हफ्ते में 3–4 बार धोएं", "नियमित रूप से शैंपू उपयोग करें।"]],
        bho: [["तकिया के खोल साफ रखीं", "हर 4–5 दिन पर खोल बदलीं।"], ["गाढ़ तेल मत लगाईं", "रात में भारी तेल से बचीं।"], ["हफ्ता में 3–4 बेर धोईं", "नियमित शैंपू इस्तेमाल करीं।"]],
        es: [["Funda Limpia", "Cambia la funda cada 4–5 días."], ["Sin Aceites Pesados", "Evita aceites espesos por la noche."], ["Lava 3–4 Veces/Sem", "Mantén constancia con el champú."]],
        fr: [["Taie Propre", "Changez la taie tous les 4–5 jours."], ["Évitez Huiles Lourdes", "Laissez respirer le cuir chevelu la nuit."], ["3–4 Lavages/Semaine", "Restez régulier avec le shampooing."]]
      }
    }
  ];

  const ROUTINE_PLANS = {
    balanced: {
      am: [
        { tag: "STEP 01 • CLEANSE", title: { en: "30-Second Gentle Wash", hi: "30 सेकंड कोमल धुलाई", bho: "30 सेकंड नरम धुलाई", es: "Lavado Suave 30s", fr: "Nettoyage Doux 30s" }, product: "CeraVe Hydrating Cream-to-Foam Cleanser", tip: { en: "Massage gently with lukewarm water and pat dry.", hi: "गुनगुने पानी से मसाज कर थपथपाकर सुखाएं।", bho: "गुनगुना पानी से मल के पोंछीं।", es: "Masajea suave con agua tibia.", fr: "Massez à l'eau tiède puis tamponnez." }, amount: { en: "Coin-sized drop", hi: "सिक्के बराबर", bho: "सिक्का बराबर", es: "Tamaño moneda", fr: "Taille pièce" } },
        { tag: "STEP 02 • HYDRATE", title: { en: "Lock In Ceramides", hi: "सेरामाइड नमी लॉक", bho: "सेरामाइड नमी लॉक", es: "Sellar Ceramidas", fr: "Hydratation Céramides" }, product: "CeraVe Daily Moisturising Lotion", tip: { en: "Smooth onto slightly damp skin to trap hydration.", hi: "हल्की गीली त्वचा पर नमी लॉक करें।", bho: "भीजल त्वचा पर लगाईं।", es: "Extiende en piel algo húmeda.", fr: "Appliquez sur peau humide." }, amount: { en: "Pea-sized drop", hi: "मटर बराबर", bho: "मटर भर", es: "Tamaño guisante", fr: "Petit pois" } },
        { tag: "STEP 03 • PROTECT", title: { en: "Daily Sun Shield", hi: "दैनिक धूप सुरक्षा", bho: "धूप से सुरक्षा", es: "Escudo Solar", fr: "Protection Solaire" }, product: "CeraVe AM Facial Moisturising Lotion SPF 50", tip: { en: "Spread over face & neck 15 min before stepping out.", hi: "बाहर जाने से 15 मिनट पहले लगाएं।", bho: "बाहर जाए से 15 मिनट पहिले लगाईं।", es: "Aplica 15 min antes de salir.", fr: "15 min avant de sortir." }, amount: { en: "Two-finger rule", hi: "दो उंगली नियम", bho: "दु अंगुरी नियम", es: "Dos dedos", fr: "Deux doigts" } }
      ],
      pm: [
        { tag: "STEP 01 • CLEANSE", title: { en: "Wash Off SPF & Dust", hi: "SPF और धूल साफ करें", bho: "SPF आ धूल हटाईं", es: "Retirar SPF y Polvo", fr: "Retirer SPF & Poussière" }, product: "CeraVe Hydrating Cream-to-Foam Cleanser", tip: { en: "Wash 30–40 seconds before bed.", hi: "सोने से पहले 30–40 सेकंड धोएं।", bho: "सूते से पहिले 30–40 सेकंड धोईं।", es: "Lava 30–40s antes de dormir.", fr: "Lavez 30–40s le soir." }, amount: { en: "Coin-sized drop", hi: "सिक्के बराबर", bho: "सिक्का बराबर", es: "Tamaño moneda", fr: "Taille pièce" } },
        { tag: "STEP 02 • TARGET", title: { en: "Smooth Skin Tone", hi: "रंगत निखारें", bho: "रंगत निखारीं", es: "Unificar Tono", fr: "Unifier le Teint" }, product: "CeraVe Resurfacing Retinol Serum (3x/week)", tip: { en: "Dab gently on dark marks on dry skin.", hi: "सूखी त्वचा पर दागों पर लगाएं।", bho: "सूखल चेहरा पर दाग पर लगाईं।", es: "Toque en marcas sobre piel seca.", fr: "Tapotez sur peau sèche 3x/sem." }, amount: { en: "1 small pump", hi: "1 छोटा पंप", bho: "1 छोटा बूंद", es: "1 pulsación", fr: "1 pression" } },
        { tag: "STEP 03 • REPAIR", title: { en: "Overnight Barrier Repair", hi: "रातभर मरम्मत", bho: "रात भर मरम्मत", es: "Reparación Nocturna", fr: "Réparation Nuit" }, product: "CeraVe PM Facial Moisturising Lotion", tip: { en: "Niacinamide + 3 Ceramides calm skin while you sleep.", hi: "सोते समय त्वचा को शांत और मजबूत रखे।", bho: "सूते के समय त्वचा ठीक करेला।", es: "Repara mientras duermes.", fr: "Répare pendant le sommeil." }, amount: { en: "Pea-sized drop", hi: "मटर बराबर", bho: "मटर भर", es: "Tamaño guisante", fr: "Petit pois" } }
      ]
    },
    oily: {
      am: [
        { tag: "STEP 01 • CLEAR", title: { en: "Oil-Balancing Wash", hi: "तेल संतुलन धुलाई", bho: "तेल कम करे वाला धुलाई", es: "Control Grasa", fr: "Anti-Brillance" }, product: "CeraVe Foaming Cleanser", tip: { en: "Focus gently on forehead, nose, and chin for 30s.", hi: "माथे, नाक व ठोड़ी पर 30 सेकंड धोएं।", bho: "माथा आ नाक पर 30 सेकंड धोईं।", es: "Enfócate en zona T 30s.", fr: "Zone T 30 secondes." }, amount: { en: "1 pump", hi: "1 पंप", bho: "1 पंप", es: "1 pulsación", fr: "1 pression" } },
        { tag: "STEP 02 • MATTE", title: { en: "Shine-Free Moisture", hi: "बिना चिपचिप नमी", bho: "बिना चिपचिप नमी", es: "Hidratación Mate", fr: "Soin Mat" }, product: "CeraVe Oil Control Gel-Cream", tip: { en: "Hydrates lightly without greasiness.", hi: "चिपचिपाहट के बिना हल्की नमी।", bho: "बिना चिपचिप के हल्का नमी।", es: "Hidrata sin brillo.", fr: "Hydrate sans gras." }, amount: { en: "Pea-sized gel", hi: "मटर बराबर", bho: "मटर भर", es: "Guisante", fr: "Noisette" } },
        { tag: "STEP 03 • PROTECT", title: { en: "Lightweight SPF 50", hi: "हल्का SPF 50", bho: "हल्का SPF 50", es: "SPF 50 Ligero", fr: "SPF 50 Léger" }, product: "CeraVe AM Facial Moisturising Lotion SPF 50", tip: { en: "Prevents dark marks after pimples heal.", hi: "दाग काले होने से रोकता है।", bho: "दाग करिया होखे से रोकेला।", es: "Evita manchas de granos.", fr: "Évite les marques brunes." }, amount: { en: "Two-finger rule", hi: "दो उंगली", bho: "दु अंगुरी", es: "Dos dedos", fr: "Deux doigts" } }
      ],
      pm: [
        { tag: "STEP 01 • UNCLOG", title: { en: "Deep Pore Wash", hi: "रोमछिद्र सफाई", bho: "रोमछिद्र सफाई", es: "Limpieza Profunda", fr: "Purification" }, product: "CeraVe Blemish Control Cleanser", tip: { en: "Wash 30s; never pop or squeeze pimples.", hi: "30 सेकंड धोएं; पिंपल्स न फोड़ें।", bho: "30 सेकंड धोईं; दाना ना फोड़ीं।", es: "No aprietes granitos.", fr: "Ne percez jamais les boutons." }, amount: { en: "Coin-sized drop", hi: "सिक्के बराबर", bho: "सिक्का बराबर", es: "Moneda", fr: "Pièce" } },
        { tag: "STEP 02 • CLEAR", title: { en: "Target Breakouts", hi: "पिंपल्स पर जेल", bho: "दाना पर जेल", es: "Tratar Granitos", fr: "Soin Ciblé" }, product: "CeraVe Blemish Control Gel", tip: { en: "Thin layer on oily or blemish spots.", hi: "दाने वाली जगह पर पतली परत लगाएं।", bho: "दाना पर पतला परत लगाईं।", es: "Capa fina en brotes.", fr: "Fine couche sur boutons." }, amount: { en: "Pea-sized layer", hi: "मटर बराबर", bho: "मटर भर", es: "Capa fina", fr: "Fine couche" } },
        { tag: "STEP 03 • BALANCE", title: { en: "Light Night Lotion", hi: "हल्का नाइट लोशन", bho: "हल्का नाइट लोशन", es: "Loción Noche", fr: "Lotion Nuit" }, product: "CeraVe PM Facial Moisturising Lotion", tip: { en: "Keeps barrier calm overnight.", hi: "रातभर त्वचा को शांत रखता है।", bho: "रात भर शांत रखेला।", es: "Calma la piel de noche.", fr: "Apaise la peau." }, amount: { en: "1 pump", hi: "1 पंप", bho: "1 पंप", es: "1 pulsación", fr: "1 pression" } }
      ]
    },
    dry: {
      am: [
        { tag: "STEP 01 • HYDRATE", title: { en: "No-Foam Cream Wash", hi: "क्रीम वॉश", bho: "क्रीम वॉश", es: "Limpieza Crema", fr: "Lait Nettoyant" }, product: "CeraVe Hydrating Cleanser", tip: { en: "Cleans gently without leaving skin tight.", hi: "बिना खिंचाव त्वचा को साफ रखे।", bho: "बिना खिंचाव साफ करे।", es: "Limpia sin tirantez.", fr: "Sans tiraillements." }, amount: { en: "1–2 pumps", hi: "1–2 पंप", bho: "1–2 पंप", es: "1–2 pulsaciones", fr: "1–2 pressions" } },
        { tag: "STEP 02 • SEAL", title: { en: "Apply on Damp Skin", hi: "गीली त्वचा पर क्रीम", bho: "भीजल पर क्रीम", es: "Aplicar Húmedo", fr: "Sur Peau Humide" }, product: "CeraVe Moisturising Cream", tip: { en: "Apply within 60 seconds of washing.", hi: "धोने के 60 सेकंड के अंदर लगाएं।", bho: "धोए के तुरंत बाद लगाईं।", es: "Aplica antes de 60s.", fr: "Dans la minute." }, amount: { en: "Pea-sized scoop", hi: "मटर बराबर", bho: "मटर भर", es: "Guisante", fr: "Noisette" } },
        { tag: "STEP 03 • SHIELD", title: { en: "Nourishing SPF 50", hi: "पोषक SPF 50", bho: "नमी वाला SPF 50", es: "SPF 50 Nutritivo", fr: "SPF 50 Nourrissant" }, product: "CeraVe AM Facial Moisturising Lotion SPF 50", tip: { en: "Protects dry skin from sun windburn.", hi: "धूप और सूखी हवा से बचाता है।", bho: "हवा आ धूप से बचावेला।", es: "Protege del viento y sol.", fr: "Protège du vent et UV." }, amount: { en: "Two-finger rule", hi: "दो उंगली", bho: "दु अंगुरी", es: "Dos dedos", fr: "Deux doigts" } }
      ],
      pm: [
        { tag: "STEP 01 • GENTLE", title: { en: "Lukewarm Cream Cleanse", hi: "गुनगुना क्रीम वॉश", bho: "गुनगुना क्रीम वॉश", es: "Lavado Tibio", fr: "Lavage Tiède" }, product: "CeraVe Hydrating Cleanser", tip: { en: "Avoid steaming hot water.", hi: "बहुत गर्म पानी न लें।", bho: "तेज गरम पानी मत लीं।", es: "Evita agua muy caliente.", fr: "Évitez l'eau très chaude." }, amount: { en: "1 pump", hi: "1 पंप", bho: "1 पंप", es: "1 pulsación", fr: "1 pression" } },
        { tag: "STEP 02 • REPLENISH", title: { en: "Rich Ceramide Layer", hi: "सेरामाइड क्रीम", bho: "सेरामाइड परत", es: "Capa Rica", fr: "Couche Riche" }, product: "CeraVe Moisturising Cream", tip: { en: "Press softly across dry cheeks.", hi: "सूखे गालों पर धीरे से लगाएं।", bho: "सूखल गाल पर लगाईं।", es: "Presiona en mejillas.", fr: "Pressez sur les joues." }, amount: { en: "Almond-sized dab", hi: "बादाम बराबर", bho: "बादाम भर", es: "Almendra", fr: "Amande" } },
        { tag: "STEP 03 • LOCK", title: { en: "Seal Rough Patches", hi: "रूखे हिस्से सील करें", bho: "फटल जगह बंद करीं", es: "Sellar Zonas", fr: "Sceller Zones" }, product: "CeraVe Advanced Repair Balm", tip: { en: "Tiny dab around nose & lips overnight.", hi: "नाक व होंठ के पास हल्का लगाएं।", bho: "नाक आ ओठ पर हल्का लगाईं।", es: "Toque en nariz y labios.", fr: "Touche nez et lèvres." }, amount: { en: "Rice-grain dab", hi: "चावल दाना बराबर", bho: "चावल भर", es: "Grano arroz", fr: "Grain de riz" } }
      ]
    },
    sensitive: {
      am: [
        { tag: "STEP 01 • SOOTHE", title: { en: "Zero-Scrub Rinse", hi: "बिना रगड़े सफाई", bho: "बिना रगड़ले धुलाई", es: "Limpieza Cero Roce", fr: "Sans Friction" }, product: "CeraVe Hydrating Cleanser", tip: { en: "Use cool water for 15–20 seconds.", hi: "15–20 सेकंड ठंडे पानी से धोएं।", bho: "15–20 सेकंड ठंडा पानी से धोईं।", es: "Agua fresca 15–20s.", fr: "Eau fraîche 15–20s." }, amount: { en: "1 pump", hi: "1 पंप", bho: "1 पंप", es: "1 pulsación", fr: "1 pression" } },
        { tag: "STEP 02 • CALM", title: { en: "Rebuild Skin Shield", hi: "सुरक्षा कवच जोड़ें", bho: "सुरक्षा परत बनाईं", es: "Calmar Barrera", fr: "Apaiser Barrière" }, product: "CeraVe Moisturising Cream", tip: { en: "Fragrance-free comfort for redness.", hi: "लाली व जलन शांत करता है।", bho: "जलन आ लाली शांत करेला।", es: "Alivia ardor al instante.", fr: "Calme les picotements." }, amount: { en: "Pea-sized scoop", hi: "मटर बराबर", bho: "मटर भर", es: "Guisante", fr: "Noisette" } },
        { tag: "STEP 03 • DEFEND", title: { en: "Gentle UV Guard", hi: "कोमल धूप सुरक्षा", bho: "नरम धूप बचाव", es: "Defensa Solar", fr: "Bouclier UV" }, product: "CeraVe AM Facial Moisturising Lotion SPF 50", tip: { en: "Blocks sun heat that worsens redness.", hi: "गालों को लाल पड़ने से रोकता है।", bho: "गाल लाल ना होखे देला।", es: "Frena calor solar.", fr: "Bloque la chaleur UV." }, amount: { en: "Two-finger rule", hi: "दो उंगली", bho: "दु अंगुरी", es: "Dos dedos", fr: "Deux doigts" } }
      ],
      pm: [
        { tag: "STEP 01 • COOL", title: { en: "Minimal 20s Cleanse", hi: "हल्की 20 सेकंड सफाई", bho: "हल्का 20 सेकंड धुलाई", es: "Lavado Corto 20s", fr: "Lavage Court 20s" }, product: "CeraVe Hydrating Cleanser", tip: { en: "Pat dry gently—skip rough towels.", hi: "मुलायम तौलिए से थपथपाएं।", bho: "नरम कपड़ा से सुखाईं।", es: "Seca a toques suaves.", fr: "Tamponnez doucement." }, amount: { en: "1 pump", hi: "1 पंप", bho: "1 पंप", es: "1 pulsación", fr: "1 pression" } },
        { tag: "STEP 02 • SOOTHE", title: { en: "Niacinamide Calm Lotion", hi: "नियासिनमाइड शांति", bho: "शांत करे वाला लोशन", es: "Loción Calmante", fr: "Lotion Apaisante" }, product: "CeraVe PM Facial Moisturising Lotion", tip: { en: "Helps redness fade overnight.", hi: "रातभर लाली कम करने में मदद।", bho: "रात भर में लाली कम करेला।", es: "Reduce rojez de noche.", fr: "Atténue les rougeurs." }, amount: { en: "1–2 pumps", hi: "1–2 पंप", bho: "1–2 पंप", es: "1–2 pulsaciones", fr: "1–2 pressions" } },
        { tag: "STEP 03 • COCOON", title: { en: "Protect Raw Areas", hi: "नाजुक हिस्सों की रक्षा", bho: "नाजुक जगह के रक्षा", es: "Proteger Zonas", fr: "Protéger Zones" }, product: "CeraVe Advanced Repair Balm", tip: { en: "Protects sensitive corners overnight.", hi: "नाजुक हिस्सों को सुरक्षित रखे।", bho: "नाजुक जगह के बचावेला।", es: "Protege zonas sensibles.", fr: "Protège zones fragiles." }, amount: { en: "Tiny tap", hi: "हल्का सा", bho: "हल्का सा", es: "Toque mínimo", fr: "Touche légère" } }
      ]
    }
  };

  /* ------------------------------------------------------------------------
     6. VITAMINS & SERUMS KNOWLEDGE + SAFE PAIRING CHECKER
     ------------------------------------------------------------------------ */
  const VITAMINS_DATA = [
    {
      id: "vitc",
      time: { en: "MORNING", hi: "सुबह", bho: "सुबह", es: "MAÑANA", fr: "MATIN" },
      role: { en: "Brightening & Glow", hi: "चमक और दाग हल्का", bho: "चमक आ दाग हल्का", es: "Luminosidad", fr: "Éclat & Taches" },
      name: { en: "Vitamin C (L-Ascorbic Acid)", hi: "विटामिन C", bho: "विटामिन C", es: "Vitamina C", fr: "Vitamine C" },
      desc: {
        en: "Fades dark sun spots, brightens dull skin, and teams up with SPF 50 to fight pollution.",
        hi: "काले धब्बों को हल्का करता है और सुबह SPF 50 के साथ प्रदूषण से बचाता है।",
        bho: "करिया दाग हल्का करेला आ चेहरा में चमक लावेला।",
        es: "Atenúa manchas solares y potencia la protección con SPF 50.",
        fr: "Estompe les taches brunes et illumine le teint sous le SPF 50."
      },
      match: "CeraVe Skin Renewing Vitamin C Serum + AM SPF 50"
    },
    {
      id: "niacinamide",
      time: { en: "AM & PM", hi: "सुबह व रात", bho: "सुबह आ रात", es: "DÍA Y NOCHE", fr: "MATIN & SOIR" },
      role: { en: "Oil Balance & Calm", hi: "तेल व लाली संतुलन", bho: "तेल आ लाली शांत", es: "Control y Calma", fr: "Équilibre & Calme" },
      name: { en: "Niacinamide (Vitamin B3)", hi: "नियासिनमाइड (विटामिन B3)", bho: "नियासिनमाइड (B3)", es: "Niacinamida (B3)", fr: "Niacinamide (B3)" },
      desc: {
        en: "Calms angry redness, keeps oily pores tidy, and gets along peacefully with almost everything.",
        hi: "लाली शांत करता है, तेल नियंत्रित रखता है और हर रूटीन में फिट बैठता है।",
        bho: "लाली शांत करेला आ फालतू तेल कम करेला।",
        es: "Calma rojeces, equilibra grasa y combina con casi todo.",
        fr: "Apaise les rougeurs, régule le sébum et se combine facilement."
      },
      match: "Built into CeraVe PM Lotion & Foaming Cleanser"
    },
    {
      id: "hyaluronic",
      time: { en: "AM & PM", hi: "सुबह व रात", bho: "सुबह आ रात", es: "DÍA Y NOCHE", fr: "MATIN & SOIR" },
      role: { en: "Water Magnet", hi: "नमी का चुंबक", bho: "पानी रोके वाला", es: "Hidratación Pura", fr: "Aimant à Eau" },
      name: { en: "Hyaluronic Acid", hi: "हयालूरोनिक एसिड", bho: "हयालूरोनिक एसिड", es: "Ácido Hialurónico", fr: "Acide Hyaluronique" },
      desc: {
        en: "Pulls water into thirsty skin for instant bounce—works best when applied on damp skin.",
        hi: "हल्की गीली त्वचा पर लगाने से तुरंत कोमलता और पानी की नमी खींचता है।",
        bho: "भीजल त्वचा पर लगावे से चेहरा तुरंत मुलायम हो जाला।",
        es: "Atrae agua a la piel para dar suavidad—aplícalo en piel húmeda.",
        fr: "Attire l'eau dans la peau—idéal sur visage encore humide."
      },
      match: "CeraVe Hydrating Hyaluronic Acid Serum"
    },
    {
      id: "retinol",
      time: { en: "NIGHT ONLY", hi: "केवल रात", bho: "खाली रात में", es: "SOLO NOCHE", fr: "SOIR UNIQUEMENT" },
      role: { en: "Mark & Pore Renewal", hi: "दाग व रोमछिद्र सुधार", bho: "दाग आ त्वचा सुधार", es: "Renovación Celular", fr: "Renouvellement" },
      name: { en: "Retinol (Vitamin A)", hi: "रेटिनॉल (विटामिन A)", bho: "रेटिनॉल (विटामिन A)", es: "Retinol (Vitamina A)", fr: "Rétinol (Vitamine A)" },
      desc: {
        en: "Speeds up skin turnover at night to fade stubborn acne marks and smooth uneven texture.",
        hi: "रात में पुराने पिंपल्स के निशान मिटाने और त्वचा चिकनी बनाने में मदद करता है।",
        bho: "रात में पुरान दाग हल्का करेला आ त्वचा चिकन बनावेला।",
        es: "Renueva la piel por la noche para atenuar marcas y alisar poros.",
        fr: "Lisse les marques d'acné et affine le grain pendant la nuit."
      },
      match: "CeraVe Resurfacing Retinol Serum"
    },
    {
      id: "salicylic",
      time: { en: "NIGHT / TARGET", hi: "रात / दाने पर", bho: "रात / दाना पर", es: "NOCHE / ZONAS", fr: "SOIR / CIBLÉ" },
      role: { en: "Pore Unclogger", hi: "रोमछिद्र सफाई", bho: "रोमछिद्र सफाई", es: "Desobstruye Poros", fr: "Désincrustant" },
      name: { en: "Salicylic Acid (BHA)", hi: "सैलिसिलिक एसिड (BHA)", bho: "सैलिसिलिक एसिड", es: "Ácido Salicílico", fr: "Acide Salicylique" },
      desc: {
        en: "Slips inside oily pores to dissolve blackheads and calm fresh pimples gently.",
        hi: "तैलीय रोमछिद्रों के अंदर जाकर ब्लैकहेड्स और पिंपल्स साफ करता है।",
        bho: "बंद रोमछिद्र के भीतर से साफ कर के पिंपल्स कम करेला।",
        es: "Penetra en poros grasos para limpiar puntos negros y granitos.",
        fr: "Pénètre les pores gras pour dissoudre points noirs et boutons."
      },
      match: "CeraVe Blemish Control Gel & SA Cleanser"
    },
    {
      id: "ceramides",
      time: { en: "AM & PM", hi: "सुबह व रात", bho: "सुबह आ रात", es: "DÍA Y NOCHE", fr: "MATIN & SOIR" },
      role: { en: "Barrier Mortar", hi: "त्वचा का सीमेंट", bho: "त्वचा के सीमेंट", es: "Cemento Cutáneo", fr: "Ciment Cutané" },
      name: { en: "3 Essential Ceramides (1, 3, 6-II)", hi: "3 आवश्यक सेरामाइड्स", bho: "3 जरूरी सेरामाइड्स", es: "3 Ceramidas Esenciales", fr: "3 Céramides Essentiels" },
      desc: {
        en: "Zero-sting building blocks that rebuild your skin barrier so every other serum stays gentle.",
        hi: "बिना जलन सुरक्षा परत जोड़ते हैं ताकि बाकी सीरम आराम से काम करें।",
        bho: "बिना जलन के त्वचा के मजबूत रखेला।",
        es: "Reconstruyen tu barrera para que ningún sérum irrite.",
        fr: "Reconstruisent la barrière pour tolérer tous les autres soins."
      },
      match: "Inside Every CeraVe Cleanser & Cream"
    }
  ];

  function evaluateSerumPairing(a, b) {
    const lang = state.lang;
    const set = [a, b].sort().join("+");

    if (a === b) {
      return {
        status: { en: "SAME INGREDIENT", hi: "एक ही सामग्री", bho: "एके चीज", es: "MISMO ACTIVO", fr: "MÊME ACTIF" }[lang],
        colorClass: "text-cyan",
        msg: {
          en: "Pick two different ingredients to see how they layer together safely!",
          hi: "दो अलग-अलग सामग्री चुनें ताकि उनकी जोड़ी जांची जा सके!",
          bho: "दु अलग चीज चुनीं ताकि ओकर जोड़ी देखल जा सके!",
          es: "¡Elige dos ingredientes distintos para comprobar si combinan!",
          fr: "Choisissez deux actifs différents pour tester leur association !"
        }[lang]
      };
    }

    if (set === "retinol+vitc" || set === "retinol+salicylic" || set === "salicylic+vitc") {
      return {
        status: { en: "USE AT DIFFERENT TIMES (SPLIT AM / PM)", hi: "अलग-अलग समय पर लगाएं", bho: "अलग समय पर लगाईं", es: "USAR EN HORARIOS DISTINTOS", fr: "À UTILISER SÉPARÉMENT" }[lang],
        colorClass: "text-red",
        msg: {
          en: "Avoid layering these two at the exact same moment—it can cause stinging or peeling. Use Vitamin C or Salicylic in one routine, and Retinol on separate nights!",
          hi: "इन दोनों को एक ही समय पर न लगाएं वरना जलन हो सकती है। एक को सुबह और रेटिनॉल को अलग रात में लगाएं।",
          bho: "ई दूनो के एक साथ मत लगाईं, जलन हो सकेला। एक सुबह आ रेटिनॉल अलग रात में लगाईं।",
          es: "No los apliques justo a la vez para evitar ardor. Usa uno en otra rutina y el Retinol solo por la noche en días alternos.",
          fr: "Évitez de les superposer au même moment pour prévenir les picotements. Alternez matin/soir ou un soir sur deux."
        }[lang]
      };
    }

    return {
      status: { en: "✓ SAFE & GREAT MATCH", hi: "✓ सुरक्षित और बेहतरीन जोड़ी", bho: "✓ सुरक्षित आ बढ़िया जोड़ी", es: "✓ COMBINACIÓN SEGURA", fr: "✓ ASSOCIATION SÛRE" }[lang],
      colorClass: "text-emerald",
      msg: {
        en: "Safe to use together! Apply the lighter, watery serum first (on slightly damp skin if using Hyaluronic Acid), then lock it in with Ceramides.",
        hi: "एक साथ उपयोग के लिए बिल्कुल सुरक्षित! पहले पतला सीरम लगाएं और ऊपर से सेरामाइड क्रीम लगाएं।",
        bho: "एक साथ लगावे खातिर एकदम ठीक बा! पहिले हल्का सीरम लगाईं फेर ऊपर से सेरामाइड क्रीम लगाईं।",
        es: "¡Combinan muy bien! Aplica primero el sérum más ligero y sella después con crema de ceramidas.",
        fr: "Très bonne association ! Appliquez d'abord le sérum le plus fluide puis scellez avec une crème aux céramides."
      }[lang]
    };
  }

  /* ------------------------------------------------------------------------
     7. SKIN DIET & FOODS DATA
     ------------------------------------------------------------------------ */
  const DIET_FOODS = {
    eat: [
      { goals: ["acne", "calm"], title: { en: "Pumpkin Seeds, Chickpeas & Lentils", hi: "कद्दू के बीज, चना और दालें", bho: "कोहड़ा के बिया, चना आ दाल", es: "Semillas de Calabaza y Lentejas", fr: "Graines de Courge & Lentilles" }, desc: { en: "Rich in zinc to help calm swollen pimples and balance skin oil.", hi: "जिंक से भरपूर जो पिंपल्स की सूजन और अतिरिक्त तेल कम करता है।", bho: "एहमें जिंक रहेला जवन पिंपल्स आ तेल कम करेला।", es: "Ricas en zinc para calmar granos y equilibrar grasa.", fr: "Riches en zinc pour apaiser les boutons et le sébum." } },
      { goals: ["dry", "calm"], title: { en: "Walnuts, Flaxseeds & Fatty Fish", hi: "अखरोट, अलसी और फैटी फिश", bho: "अखरोट, तीसी आ मछरी", es: "Nueces, Lino y Salmón", fr: "Noix, Graines de Lin & Saumon" }, desc: { en: "Omega-3 healthy fats strengthen your skin barrier from inside.", hi: "ओमेगा-3 अंदर से त्वचा के सुरक्षा कवच को मजबूत बनाता है।", bho: "ओमेगा-3 भीतर से त्वचा के सुरक्षा परत मजबूत करेला।", es: "Grasas Omega-3 que fortalecen la barrera desde dentro.", fr: "Les Oméga-3 renforcent la barrière cutanée." } },
      { goals: ["glow", "acne"], title: { en: "Oranges, Amla, Berries & Bell Peppers", hi: "संतरा, आंवला, बेरीज़ और शिमला मिर्च", bho: "संतरा, आंवला आ शिमला मिर्च", es: "Naranja, Bayas y Pimiento", fr: "Agrumes, Baies & Poivron" }, desc: { en: "Vitamin C helps your skin build firmness and fade dullness.", hi: "प्राकृतिक विटामिन C त्वचा में कसावट और निखार लाता है।", bho: "विटामिन C से चेहरा पर चमक आवेला।", es: "Vitamina C natural para dar firmeza y brillo.", fr: "La Vitamine C naturelle redonne de l'éclat." } },
      { goals: ["dry", "glow"], title: { en: "Cucumber, Watermelon & Coconut Water", hi: "खीरा, तरबूज और नारियल पानी", bho: "खीरा, तरबूज आ नारियल पानी", es: "Pepino, Sandía y Agua de Coco", fr: "Concombre, Pastèque & Eau de Coco" }, desc: { en: "Water-rich foods keep thirsty skin plump and smooth.", hi: "पानी से भरपूर खाद्य पदार्थ रूखी त्वचा को मुलायम रखते हैं।", bho: "पानी वाला खाना त्वचा के नरम रखेला।", es: "Hidratan la piel desde dentro todo el día.", fr: "Hydratent les peaux assoiffées de l'intérieur." } },
      { goals: ["calm", "glow"], title: { en: "Carrots, Tomatoes & Plain Yogurt", hi: "गाजर, टमाटर और ताज़ा दही", bho: "गाजर, टमाटर आ ताजा दही", es: "Zanahoria, Tomate y Yogur", fr: "Carotte, Tomate & Yaourt Nature" }, desc: { en: "Antioxidants + probiotics help calm redness and support sun resilience.", hi: "एंटीऑक्सीडेंट और प्रोबायोटिक्स लाली शांत रखने में मदद करते हैं।", bho: "लाली कम करेला आ पेट के साथ त्वचा ठीक रखेला।", es: "Antioxidantes y probióticos que calman la rojez.", fr: "Antioxydants et probiotiques apaisants." } }
    ],
    avoid: [
      { goals: ["acne", "glow"], title: { en: "Sugary Sodas, Candy & White Bread", hi: "मीठे सोडा, मिठाई और मैदा", bho: "मीठ सोडा, मिठाई आ मैदा", es: "Refrescos, Dulces y Pan Blanco", fr: "Sodas, Sucreries & Pain Blanc" }, desc: { en: "Fast blood-sugar spikes tell oil glands to produce more pore-clogging oil.", hi: "तेज शुगर स्पाइक से त्वचा ज़्यादा तेल बनाती है और पिंपल्स बढ़ते हैं।", bho: "चीनी आ मैदा से चेहरा में बेसी तेल बनेला।", es: "Los picos de azúcar aumentan la grasa y los brotes.", fr: "Les pics de sucre stimulent l'excès de sébum." } },
      { goals: ["acne"], title: { en: "Excess Skim Dairy & Whey Shakes", hi: "अधिक स्किम दूध और व्हे शेक्स", bho: "बेसी दूध वाला मीठ शेक", es: "Exceso de Lácteos Descremados", fr: "Excès de Lait Écrémé" }, desc: { en: "Can trigger jawline breakouts in acne-prone people—try unsweetened oat or soy milk.", hi: "कुछ लोगों में पिंपल्स बढ़ा सकता है; ओट या सोया दूध आज़माएं।", bho: "केकरो-केकरो में दाना बढ़ा सकेला।", es: "Puede empeorar brotes en personas propensas.", fr: "Peut favoriser les boutons chez les peaux sujettes." } },
      { goals: ["dry", "calm"], title: { en: "Very Salty Chips & Instant Noodles", hi: "बहुत नमकीन चिप्स व इंस्टेंट नूडल्स", bho: "बेसी नून वाला चिप्स आ नूडल्स", es: "Snacks Muy Salados", fr: "Snacks Très Salés" }, desc: { en: "High salt pulls water out, leaving skin feeling puffy yet dry.", hi: "अधिक नमक पानी खींचकर त्वचा को रूखा व सूजा हुआ बनाता है।", bho: "बेसी नून से चेहरा सूजल आ सूखल लागेला।", es: "El exceso de sal deshidrata y genera hinchazón.", fr: "L'excès de sel déshydrate et gonfle le visage." } },
      { goals: ["calm", "acne"], title: { en: "Deep-Fried Greasy Fast Food", hi: "तला-भुना फास्ट फूड", bho: "बेसी तलाल फास्ट फूड", es: "Comida Rápida Frita", fr: "Fritures Grasses" }, desc: { en: "Oxidized frying oils fuel skin inflammation and redness.", hi: "तला हुआ तेल त्वचा में सूजन और लाली को बढ़ाता है।", bho: "तलाल तेल से चेहरा पर जलन आ दाना बढ़ेला।", es: "Favorece la inflamación y rojez cutánea.", fr: "Favorise l'inflammation et les rougeurs." } }
    ]
  };

  /* ------------------------------------------------------------------------
     8. PHANTOM AI KNOWLEDGE BASE & STRICT GUARDRAIL
     ------------------------------------------------------------------------ */
  const PHANTOM_REPLIES = {
    greeting: {
      en: "Hi! I'm Phantom AI. Ask me anything in simple words about skincare, CeraVe routines, serums, face yoga, or healthy skin foods!",
      hi: "नमस्ते! मैं Phantom AI हूँ। मुझसे आसान शब्दों में स्किनकेयर, CeraVe रूटीन, सीरम, फेस योगा या त्वचा के लिए स्वस्थ भोजन के बारे में पूछें!",
      bho: "प्रणाम! हम Phantom AI बानी। हमसे स्किनकेयर, CeraVe रूटीन, सीरम, फेस योगा या बढ़िया खाना के बारे में कुछो पूछीं!",
      es: "¡Hola! Soy Phantom AI. Pregúntame en palabras simples sobre cuidado facial, rutinas CeraVe, sérums, yoga facial o alimentos saludables para la piel.",
      fr: "Bonjour ! Je suis Phantom AI. Posez-moi vos questions simplement sur la peau, les routines CeraVe, les sérums, le yoga facial ou l'alimentation !"
    },
    casual: {
      en: "You're all set! Whenever you're ready, feel free to ask me about your daily skin routine, serums, face yoga poses, or skin-healthy foods.",
      hi: "जी बिल्कुल! जब भी चाहें, मुझसे अपने दैनिक स्किन रूटीन, सीरम, फेस योगा या त्वचा के लिए सही आहार के बारे में पूछ सकते हैं।",
      bho: "जी ठीक बा! जब मन करे, हमसे अपना रोज के स्किन रूटीन, सीरम, फेस योगा या बढ़िया खाना के बारे में पूछीं।",
      es: "¡Perfecto! Cuando quieras, pregúntame sobre tu rutina diaria, sérums, posturas de yoga facial o alimentos saludables para tu piel.",
      fr: "Parfait ! Quand vous voulez, posez-moi vos questions sur votre routine, les sérums, le yoga facial ou l'alimentation saine pour la peau."
    },
    creator: {
      en: "I'm Phantom AI, built under Team TechPhantom by Vineet Mishra.",
      hi: "मैं Phantom AI हूँ, जिसे Team TechPhantom के तहत Vineet Mishra ने बनाया है।",
      bho: "हम Phantom AI बानी, जेकरा के Team TechPhantom के तहत Vineet Mishra बनवले बाड़न।",
      es: "Soy Phantom AI, desarrollado bajo Team TechPhantom por Vineet Mishra.",
      fr: "Je suis Phantom AI, développé sous Team TechPhantom par Vineet Mishra."
    },
    acne: {
      en: "For pimples and oily skin: 1) Wash 30 seconds with CeraVe Foaming Cleanser (never scrub hard). 2) Apply a thin layer of Blemish Control Gel at night. 3) Wear oil-free moisturizer + CeraVe AM SPF 50 every morning, and eat zinc-rich foods like pumpkin seeds & lentils while limiting sugary drinks!",
      hi: "पिंपल्स के लिए: 1) CeraVe Foaming Cleanser से 30 सेकंड धोएं। 2) रात में Blemish Control Gel की पतली परत लगाएं। 3) सुबह ऑयल-फ्री नमी और SPF 50 लगाएं, और मीठे पेय कम कर दालें व कद्दू के बीज खाएं।",
      bho: "पिंपल्स खातिर: 1) CeraVe Foaming Cleanser से 30 सेकंड धोईं। 2) रात में Blemish Control Gel लगाईं। 3) सुबह SPF 50 लगाईं आ मीठ सोडा कम कर के दाल आ हरी सब्जी खाईं।",
      es: "Para granos: 1) Lava 30s con CeraVe Foaming Cleanser. 2) Usa Blemish Control Gel por la noche. 3) Aplica loción libre de grasa + SPF 50 de día, y suma lentejas/semillas limitando azúcar.",
      fr: "Contre les boutons : 1) Lavez 30s avec CeraVe Gel Moussant. 2) Appliquez Blemish Control Gel le soir. 3) Misez sur un soin sans huile + SPF 50 le matin, et limitez le sucre."
    },
    dry: {
      en: "Tight or flaky skin needs gentle water retention! Wash with creamy CeraVe Hydrating Cleanser in lukewarm water, apply Moisturising Cream (with 3 Essential Ceramides) within 60 seconds onto damp skin, and eat Omega-3 foods like walnuts, flaxseeds, and cucumber.",
      hi: "रूखी या खिंची त्वचा के लिए CeraVe Hydrating Cleanser इस्तेमाल करें, धोने के 1 मिनट के अंदर हल्की गीली त्वचा पर Moisturising Cream लगाएं, और खाने में अखरोट, अलसी व खीरा शामिल करें।",
      bho: "सूखल त्वचा खातिर Hydrating Cleanser से धो के तुरंत हल्का भीजल चेहरा पर Moisturising Cream लगाईं, आ अखरोट, तीसी आ खीरा खाईं।",
      es: "Para piel tirante: limpia con CeraVe Hydrating Cleanser en agua tibia, sella con Moisturising Cream en piel húmeda antes de 60s, y añade nueces y pepino.",
      fr: "Peau qui tire ? Utilisez la Crème Lavante Hydratante à l'eau tiède, scellez avec CeraVe Crème Hydratante dans les 60s sur peau humide, et mangez noix et concombre."
    },
    vitamins: {
      en: "Great serum rules made simple: Vitamin C + SPF 50 brighten dark spots in the morning. Niacinamide and Hyaluronic Acid work smoothly morning & night. Use Retinol only at night (don't layer it at the same moment with Vitamin C or Salicylic Acid).",
      hi: "सीरम का आसान नियम: सुबह Vitamin C + SPF 50 चमक लाते हैं। Niacinamide और Hyaluronic Acid सुबह-रात कभी भी लग सकते हैं। Retinol केवल रात में लगाएं (Vitamin C या Salicylic के ठीक साथ न मिलाएं)।",
      bho: "सीरम के आसान नियम: सुबह विटामिन C + SPF 50 बढ़िया रहेला। नियासिनमाइड आ हयालूरोनिक सुबह-रात दूनो टाइम चल सकेला। रेटिनॉल खाली रात में लगाईं।",
      es: "Regla simple de sérums: Vitamina C + SPF 50 por la mañana; Niacinamida e Hialurónico día y noche; Retinol solo de noche separado de ácidos o Vitamina C.",
      fr: "Règle simple : Vitamine C + SPF 50 le matin ; Niacinamide et Acide Hyaluronique matin et soir ; Rétinol uniquement le soir, séparé de la Vitamine C et du BHA."
    },
    diet: {
      en: "For clear, glowing skin from within: eat Omega-3s (walnuts, flaxseeds, salmon), Vitamin C fruits (oranges, berries), zinc-rich lentils/pumpkin seeds, and 8 glasses of water daily. Try to limit sugary sodas, very salty chips, and deep-fried snacks.",
      hi: "साफ व चमकती त्वचा के लिए अखरोट, अलसी, संतरा, बेरीज़, दालें और रोज़ 8 गिलास पानी लें। मीठे सोडा, बहुत नमकीन चिप्स और तला हुआ खाना कम करें।",
      bho: "बढ़िया त्वचा खातिर अखरोट, संतरा, दाल, खीरा आ 8 गिलास पानी रोज लीं। मीठ सोडा आ बेसी तलाल-नून वाला चीज कम करीं।",
      es: "Para una piel radiante desde dentro: come nueces, bayas, lentejas, pepino y 8 vasos de agua al día, limitando refrescos azucarados y frituras.",
      fr: "Pour une belle peau : privilégiez noix, agrumes, baies, lentilles, concombre et 8 verres d'eau par jour, tout en limitant sodas sucrés et fritures."
    },
    spf: {
      en: "Use the 'two-finger rule' for CeraVe AM Facial Moisturising Lotion SPF 50: two strips along your index and middle finger cover your face and neck 15 minutes before going outside!",
      hi: "CeraVe AM SPF 50 के लिए 'दो-उंगली नियम' अपनाएं: तर्जनी और मध्यमा उंगली पर दो लाइनें पूरे चेहरे और गर्दन के लिए सही मात्रा हैं।",
      bho: "CeraVe AM SPF 50 खातिर दु अंगुरी भर क्रीम चेहरा आ गर्दन पर बाहर जाए से 15 मिनट पहिले लगाईं।",
      es: "Usa la regla de los dos dedos con CeraVe AM SPF 50 para cubrir rostro y cuello 15 minutos antes de salir.",
      fr: "Suivez la règle des deux doigts pour CeraVe AM SPF 50 sur visage et cou 15 minutes avant de sortir."
    },
    barrier: {
      en: "If your skin stings or turns red, pause all scrubs, Vitamin C, and Retinol for 7 days. Wash gently with CeraVe Hydrating Cleanser, apply Moisturising Cream (Ceramides 1, 3, 6-II) on damp skin, and protect with SPF 50.",
      hi: "अगर चेहरे पर जलन या लाली है तो 7 दिन के लिए स्क्रब, विटामिन C और रेटिनॉल बंद करें। केवल Hydrating Cleanser, Moisturising Cream और सुबह SPF 50 इस्तेमाल करें।",
      bho: "जलन या लाली होखे त 7 दिन स्क्रब आ तेज सीरम बंद करीं। खाली Hydrating Cleanser, Moisturising Cream आ SPF 50 लगाईं।",
      es: "Si arde o está roja, pausa exfoliantes y retinol por 7 días. Solo limpia con Hydrating Cleanser, aplica Moisturising Cream y usa SPF 50.",
      fr: "En cas de brûlure ou rougeur, stoppez gommages et rétinol 7 jours : utilisez la Crème Lavante, la Crème Hydratante aux Céramides et le SPF 50."
    },
    dandruff: {
      en: "To calm dandruff without drying hair: wet scalp with warm water, massage CeraVe Anti-Dandruff Hydrating Shampoo with fingertips (never nails!), wait 2 minutes, and rinse clean 3–4 times a week.",
      hi: "डैंड्रफ कम करने के लिए गुनगुने पानी से सिर भिगोएं, उंगलियों से CeraVe Anti-Dandruff Shampoo लगाकर 2 मिनट रुकें और फिर धो लें।",
      bho: "रूसी ठीक करे खातिर गुनगुना पानी से बाल भीजा के उंगली से CeraVe Anti-Dandruff Shampoo लगाईं आ 2 मिनट बाद धो लीं।",
      es: "Para la caspa: masajea CeraVe Anti-Dandruff Shampoo con las yemas de los dedos, espera 2 minutos y enjuaga bien 3–4 veces por semana.",
      fr: "Contre les pellicules : massez CeraVe Shampooing Anti-Pelliculaire du bout des doigts, laissez agir 2 minutes et rincez 3–4 fois par semaine."
    },
    fitzpatrick: {
      en: "Fitzpatrick Types I–II burn very fast and need SPF 50+ plus extra-soothing CeraVe Moisturising Cream. Types III–IV balance well with lightweight lotion and antioxidants. Types V–VI have higher natural melanin, so focus on zero-white-cast fluid SPF 50 and rich ceramide moisture to stop ashiness and post-acne dark marks!",
      hi: "फिट्ज़पैट्रिक टाइप I–II जल्दी जलते हैं, इसलिए SPF 50+ और सुखदायक क्रीम ज़रूरी है। टाइप III–IV को संतुलित नमी चाहिए। टाइप V–VI के लिए बिना सफेद परत (Zero White-Cast) वाला SPF और गाढ़ी सेरामाइड क्रीम सबसे अच्छी है ताकि रूखापन और काले निशान न दिखें।",
      bho: "टाइप I–II धूप में जल्दी लाल पड़ेला त SPF 50+ आ नरम क्रीम चाहीं। टाइप III–IV खातिर संतुलित नमी ठीक रहेला। टाइप V–VI खातिर बिना उजर परत वाला SPF आ बढ़िया सेरामाइड क्रीम जरूरी बा।",
      es: "Los tipos Fitzpatrick I–II se queman rápido y necesitan SPF 50+ y crema reparadora. Los tipos IV–VI deben priorizar protector invisible sin residuo blanco y ceramidas ricas contra manchas.",
      fr: "Les phototypes I–II brûlent vite et exigent SPF 50+ et crème apaisante. Les phototypes IV–VI profitent d'un fluide SPF invisible sans traces blanches et de céramides riches contre les taches."
    },
    yoga: {
      en: "Face Yoga boosts oxygen-rich blood glow in 5 minutes! Try Kapalbhati Breathwork for dullness, Fish Face & Cheek Lifter for cheek firmness, Forehead Smoother for brow tension, and Lymphatic Neck & Jawline Glide (with clean hands + light CeraVe moisturizer) to drain puffiness.",
      hi: "5 मिनट का फेस योगा चेहरे पर ताज़ा ऑक्सीजन और चमक लाता है! थकान हटाने के लिए कपालभाति/प्राणायाम, गालों के लिए फिश फेस और सूजन कम करने के लिए लिम्फैटिक नेक ग्लाइड (हल्की क्रीम लगाकर) आज़माएं।",
      bho: "5 मिनट फेस योगा चेहरा पर नेचुरल चमक लावेला! कपालभाति प्राणायाम, फिश फेस आ लिम्फैटिक ग्लाइड (साफ हाथ आ हल्का क्रीम लगा के) जरूर करीं।",
      es: "¡El Yoga Facial de 5 minutos activa el brillo natural! Prueba Pranayama para oxigenar, Cara de Pez para mejillas y Deslizamiento Linfático con hidratante ligero para desinflamar.",
      fr: "5 minutes de Yoga Facial relancent l'éclat ! Essayez Kapalbhati pour oxygéner, Visage Poisson pour les joues et Drainage Lymphatique (mains propres + crème légère) contre les poches."
    }
  };

  /* ------------------------------------------------------------------------
     8B. FITZPATRICK PHOTOTYPES (TYPES I TO VI) & FACE YOGA POSES
     ------------------------------------------------------------------------ */
  const FITZPATRICK_DATA = [
    {
      id: "I",
      swatch: "#FCEAE0",
      label: { en: "Type I", hi: "टाइप I", bho: "टाइप I", es: "Tipo I", fr: "Type I" },
      name: { en: "Very Fair / Ivory", hi: "अति गोरा / आइवरी", bho: "बहुत साफ / आइवरी", es: "Muy Clara / Marfil", fr: "Très Claire / Ivoire" },
      behavior: { en: "Always burns easily, never tans", hi: "हमेशा जल्दी जलती है, टैन नहीं होती", bho: "जल्दी लाल पड़ेला, टैन ना होला", es: "Siempre se quema, nunca broncea", fr: "Brûle toujours, ne bronze jamais" },
      uvAlert: { en: "Maximum UV Sensitivity — Apply SPF 50+ every morning & reapply every 2h outdoors", hi: "अधिकतम UV संवेदनशीलता — रोज़ SPF 50+ लगाएं", bho: "तेज धूप से बहुत खतरा — रोज SPF 50+ लगाईं", es: "Sensibilidad UV Máxima — SPF 50+ diario", fr: "Sensibilité UV Maximale — SPF 50+ requis" },
      pihRisk: { en: "Low Dark-Spot Risk • High Sunburn Risk", hi: "दाग कम • सनबर्न का उच्च जोखिम", bho: "दाग कम • धूप से जलन के बेसी खतरा", es: "Bajo riesgo de manchas • Alto riesgo solar", fr: "Risque taches faible • Coup de soleil élevé" },
      textureRec: { en: "Extra-Soothing Barrier Cream + Broad-Spectrum SPF 50+", hi: "अति-सुखदायक बैरियर क्रीम + SPF 50+", bho: "अति-नरम बैरियर क्रीम + SPF 50+", es: "Crema Barrera Extra Calmante + SPF 50+", fr: "Crème Barrière Apaisante + SPF 50+" },
      advice: {
        en: "Needs maximum broad-spectrum SPF 50+ protection & gentle barrier repair with soothing ceramides.",
        hi: "अधिकतम SPF 50+ सुरक्षा और कोमल सेरामाइड बैरियर मरम्मत की ज़रूरत है।",
        bho: "अधिकतम SPF 50+ सुरक्षा आ नरम सेरामाइड मरम्मत चाहीं।",
        es: "Necesita máxima protección SPF 50+ y reparación suave con ceramidas.",
        fr: "Exige une protection SPF 50+ maximale et une réparation barrière douce."
      }
    },
    {
      id: "II",
      swatch: "#F5D5BC",
      label: { en: "Type II", hi: "टाइप II", bho: "टाइप II", es: "Tipo II", fr: "Type II" },
      name: { en: "Fair / Peach", hi: "गोरा / पीच", bho: "साफ / पीच", es: "Clara / Melocotón", fr: "Claire / Pêche" },
      behavior: { en: "Burns easily, tans minimally", hi: "आसानी से जलती है, बहुत हल्का टैन", bho: "जल्दी लाल होला, हल्का टैन", es: "Se quema fácil, broncea poco", fr: "Brûle facilement, bronze peu" },
      uvAlert: { en: "High UV Sensitivity — Daily SPF 50 & calm hydration required", hi: "उच्च UV संवेदनशीलता — रोज़ SPF 50 ज़रूरी", bho: "तेज UV संवेदनशीलता — रोज SPF 50 चाहीं", es: "Alta Sensibilidad UV — SPF 50 diario", fr: "Haute Sensibilité UV — SPF 50 quotidien" },
      pihRisk: { en: "Low-Moderate Dark-Spot Risk • High Redness Risk", hi: "हल्का दाग जोखिम • लाली का जोखिम", bho: "हल्का दाग आ लाली के खतरा", es: "Riesgo moderado de rojez", fr: "Risque rougeurs élevé" },
      textureRec: { en: "Soothing Ceramide Cream + Fragrance-Free Hydrating Wash", hi: "सुखदायक सेरामाइड क्रीम + हाइड्रेटिंग वॉश", bho: "नरम सेरामाइड क्रीम + हाइड्रेटिंग वॉश", es: "Crema Calmante de Ceramidas + Limpiador Suave", fr: "Crème Apaisante Céramides + Lavant Doux" },
      advice: {
        en: "Needs high UV defense & soothing ceramides to calm post-sun redness.",
        hi: "धूप से उच्च सुरक्षा और लाली शांत करने वाले सेरामाइड्स की ज़रूरत है।",
        bho: "तेज धूप से सुरक्षा आ लाली शांत करे वाला सेरामाइड्स चाहीं।",
        es: "Necesita alta defensa UV y ceramidas calmantes contra la rojez.",
        fr: "Requiert une haute défense UV et des céramides apaisants."
      }
    },
    {
      id: "III",
      swatch: "#E1B899",
      label: { en: "Type III", hi: "टाइप III", bho: "टाइप III", es: "Tipo III", fr: "Type III" },
      name: { en: "Light Olive / Medium Fair", hi: "हल्का गेहुंआ / ऑलिव", bho: "हल्का गेहुंआ", es: "Oliva Claro / Medio", fr: "Médium / Olive Clair" },
      behavior: { en: "Sometimes burns, gradually tans", hi: "कभी-कभी जलती है, धीरे-धीरे टैन", bho: "कबो-कबो लाल होला, धीरे टैन होला", es: "A veces quema, broncea gradual", fr: "Brûle parfois, bronze peu à peu" },
      uvAlert: { en: "Moderate-High UV Alert — Morning SPF 50 prevents uneven tanning", hi: "मध्यम-उच्च UV — सुबह SPF 50 टैनिंग रोकता है", bho: "मध्यम-तेज धूप — सुबह SPF 50 लगाईं", es: "Alerta UV Media-Alta — SPF 50 AM", fr: "Alerte UV Modérée — SPF 50 le matin" },
      pihRisk: { en: "Moderate Post-Acne Spot Risk", hi: "मध्यम काले निशान जोखिम", bho: "मध्यम दाग के खतरा", es: "Riesgo Moderado de Manchas", fr: "Risque Modéré de Taches" },
      textureRec: { en: "Balanced Lotion + Vitamin C / Niacinamide + AM SPF 50", hi: "संतुलित लोशन + विटामिन C / नियासिनमाइड", bho: "संतुलित लोशन + विटामिन C / नियासिनमाइड", es: "Loción Equilibrada + Vitamina C + SPF 50", fr: "Lotion Équilibrée + Vitamine C + SPF 50" },
      advice: {
        en: "Needs balanced hydration & antioxidant protection to prevent uneven tanning.",
        hi: "असमान टैनिंग से बचने के लिए संतुलित नमी और एंटीऑक्सीडेंट सुरक्षा चाहिए।",
        bho: "असमान टैनिंग रोके खातिर संतुलित नमी आ एंटीऑक्सीडेंट चाहीं।",
        es: "Necesita hidratación equilibrada y antioxidantes diarios.",
        fr: "Profite d'une hydratation équilibrée et d'antioxydants."
      }
    },
    {
      id: "IV",
      swatch: "#C28D64",
      label: { en: "Type IV", hi: "टाइप IV", bho: "टाइप IV", es: "Tipo IV", fr: "Type IV" },
      name: { en: "Medium Brown / Olive", hi: "सांवला / मध्यम भूरा", bho: "सांवर / मध्यम भूरा", es: "Moreno Medio / Oliva", fr: "Mat / Olive Moyen" },
      behavior: { en: "Rarely burns, tans easily", hi: "शायद ही जलती है, आसानी से टैन", bho: "कम जलेला, जल्दी टैन हो जाला", es: "Rara vez quema, broncea fácil", fr: "Brûle rarement, bronze vite" },
      uvAlert: { en: "Visible Light & UV Trigger — Invisible SPF 50 prevents dark spots", hi: "धूप व रोशनी से काले दाग — हल्का SPF 50 लगाएं", bho: "धूप से करिया दाग बढ़ेला — हल्का SPF 50 लगाईं", es: "Luz Visible y UV — SPF invisible previene manchas", fr: "Lumière & UV — SPF invisible anti-taches" },
      pihRisk: { en: "High Post-Acne Dark-Spot (PIH) Risk", hi: "पिंपल्स के बाद काले दाग का उच्च जोखिम", bho: "पिंपल्स के बाद करिया दाग के बेसी खतरा", es: "Alto Riesgo de Manchas Post-Acné", fr: "Haut Risque d'Hyperpigmentation" },
      textureRec: { en: "Invisible Non-Comedogenic Fluid SPF 50 + Niacinamide", hi: "हल्का नॉन-कॉमेडोजेनिक SPF 50 + नियासिनमाइड", bho: "बिना उजर परत के SPF 50 + नियासिनमाइड", es: "Fluido SPF 50 Invisible + Niacinamida", fr: "Fluide SPF 50 Invisible + Niacinamide" },
      advice: {
        en: "Prone to post-acne dark spots (PIH); needs gentle brightening & non-comedogenic SPF.",
        hi: "पिंपल्स के बाद काले दाग जल्दी बनते हैं; हल्का निखार और नॉन-कॉमेडोजेनिक SPF ज़रूरी है।",
        bho: "दाना के बाद करिया दाग बन जाला; हल्का चमक आ नॉन-कॉमेडोजेनिक SPF जरूरी बा।",
        es: "Propensa a manchas post-acné; requiere iluminación suave y SPF ligero.",
        fr: "Sujette aux taches post-acné : privilégiez éclat doux et SPF non comédogène."
      }
    },
    {
      id: "V",
      swatch: "#8D5534",
      label: { en: "Type V", hi: "टाइप V", bho: "टाइप V", es: "Tipo V", fr: "Type V" },
      name: { en: "Deep Brown", hi: "गहरा भूरा", bho: "गहरा सांवला", es: "Moreno Oscuro", fr: "Brun Foncé" },
      behavior: { en: "Very rarely burns, tans deeply", hi: "बहुत कम जलती है, गहरा टैन", bho: "ना के बराबर जलेला, गहरा टैन", es: "Casi nunca quema, broncea intenso", fr: "Brûle très rarement, bronze fort" },
      uvAlert: { en: "Zero-White-Cast UV Shield — Keeps tone even without chalky residue", hi: "बिना सफेद परत वाला SPF — रंगत एक समान रखे", bho: "बिना उजर निशान के SPF — रंग बराबर रखेला", es: "SPF Sin Residuo Blanco — Tono uniforme", fr: "SPF Zéro Trace Blanche — Teint unifié" },
      pihRisk: { en: "High Uneven Pigment & Ashiness Risk", hi: "असमान रंगत व सफेदी/रूखेपन का जोखिम", bho: "असमान रंग आ सूखल राख नियन दिखे के खतरा", es: "Riesgo de Manchas y Resequedad Ceniza", fr: "Risque Taches & Aspect Terne" },
      textureRec: { en: "Rich Ceramides Cream + Zero-White-Cast Fluid SPF 50", hi: "गाढ़ी सेरामाइड क्रीम + ज़ीरो-व्हाइट-कास्ट SPF 50", bho: "गाढ़ सेरामाइड क्रीम + बिना उजर दाग SPF 50", es: "Crema Rica en Ceramidas + SPF Fluido Invisible", fr: "Crème Riche Céramides + SPF Fluide Invisible" },
      advice: {
        en: "Higher melanin protects from burns, but sensitive to uneven dark marks & ashiness—needs rich ceramides & zero-white-cast SPF.",
        hi: "अधिक मेलेनिन धूप से बचाता है, पर असमान दाग व रूखेपन के लिए गाढ़ी सेरामाइड क्रीम और बिना सफेद परत वाला SPF चाहिए।",
        bho: "असमान दाग आ रूखापन से बचे खातिर गाढ़ सेरामाइड क्रीम आ बिना उजर निशान के SPF जरूरी बा।",
        es: "Sensible a manchas y aspecto ceniciento; necesita ceramidas ricas y SPF sin rastro blanco.",
        fr: "Sensible aux taches et à la sécheresse : exige des céramides riches et un SPF sans traces blanches."
      }
    },
    {
      id: "VI",
      swatch: "#4E2B18",
      label: { en: "Type VI", hi: "टाइप VI", bho: "टाइप VI", es: "Tipo VI", fr: "Type VI" },
      name: { en: "Rich Dark / Ebony", hi: "गहरा डार्क / आबनूस", bho: "बहुत गहरा / एबोनी", es: "Oscuro Profundo / Ébano", fr: "Foncé Profond / Ébène" },
      behavior: { en: "Never burns, deeply pigmented", hi: "कभी नहीं जलती, गहरा मेलेनिन", bho: "कबो ना जलेला, भरपूर मेलेनिन", es: "Nunca se quema, muy pigmentada", fr: "Ne brûle jamais, très pigmentée" },
      uvAlert: { en: "Invisible-Finish Sun Care — Blocks dark-spot darkening cleanly", hi: "अदृश्य फिनिश धूप सुरक्षा — दाग गहरे न होने दें", bho: "बिना दिखल धूप बचाव — दाग के अउर करिया ना होखे देला", es: "Protección Solar Acabado Invisible", fr: "Soin Solaire Fini Invisible" },
      pihRisk: { en: "High Ashiness & Dark-Mark Sensitivity", hi: "रूखापन (ऐशीनेस) और गहरे दाग की संवेदनशीलता", bho: "सूखापन आ गहिरा दाग के संवेदनशीलता", es: "Alta Sensibilidad a Resequedad y Marcas", fr: "Forte Sensibilité Sécheresse & Marques" },
      textureRec: { en: "Deep Lipid Moisture Cream + Non-Stripping Wash + Invisible SPF", hi: "गहरा लिपिड मॉइस्चर + बिना झाग क्लींजर + इनविजिबल SPF", bho: "गहिरा नमी क्रीम + नरम धुलाई + इनविजिबल SPF", es: "Crema Lipídica Profunda + Limpiador Suave + SPF Invisible", fr: "Baume Lipides Profond + Lavant Doux + SPF Invisible" },
      advice: {
        en: "Needs deep lipid moisture lock, gentle non-stripping cleansers, and invisible-finish sun care.",
        hi: "गहरे लिपिड मॉइस्चर लॉक, कोमल बिना झाग वाले क्लींजर और अदृश्य फिनिश सन केयर की ज़रूरत है।",
        bho: "गहिरा नमी लॉक, बिना खिंचाव वाला क्लींजर आ इनविजिबल सन केयर जरूरी बा।",
        es: "Necesita lípidos profundos, limpiador que no reseque y protector invisible.",
        fr: "Nécessite des lipides profonds, un nettoyant ultra-doux et un écran fini invisible."
      }
    }
  ];

  const FACE_YOGA_POSES = [
    {
      id: "kapalbhati",
      durationLabel: { en: "60s • 30 gentle pulses × 2 rounds", hi: "60s • 30 हल्के श्वास × 2 राउंड", bho: "60s • 30 हल्का सांस × 2 राउंड", es: "60s • 30 pulsos suaves × 2", fr: "60s • 30 expirations douces × 2" },
      title: { en: "Kapalbhati & Pranayama (Deep Oxygen Breathwork)", hi: "कपालभाति व प्राणायाम (डीप ऑक्सीजन ब्रीथवर्क)", bho: "कपालभाति आ प्राणायाम (सांस व्यायाम)", es: "Kapalbhati y Pranayama (Respiración de Oxígeno)", fr: "Kapalbhati & Pranayama (Souffle Oxygénant)" },
      shortGoal: { en: "Improves blood oxygenation & clears dullness.", hi: "रक्त में ऑक्सीजन बढ़ाकर बेजान रंगत साफ करता है।", bho: "चेहरा पर ऑक्सीजन बढ़ा के सुस्ती दूर करेला।", es: "Mejora la oxigenación sanguínea y elimina la piel apagada.", fr: "Améliore l'oxygénation sanguine et chasse le teint terne." },
      postureSetup: {
        en: "Sit tall cross-legged or upright on a chair with shoulders relaxed, spine straight, and clean hands resting on your knees.",
        hi: "रीढ़ सीधी रखकर आराम से बैठें, कंधे ढीले छोड़ें और साफ हाथ घुटनों पर रखें।",
        bho: "रीढ़ सीधा कर के बइठीं, कंधा ढीला रखीं आ साफ हाथ ठेहुना पर रखीं।",
        es: "Siéntate con la espalda recta, hombros relajados y manos limpias sobre las rodillas.",
        fr: "Asseyez-vous le dos droit, épaules détendues et mains propres sur les genoux."
      },
      steps: {
        en: [
          "Step 1: Inhale deeply through your nose for 4 seconds, filling your belly softly.",
          "Step 2: Exhale in short, gentle nasal bursts while pulling your lower belly inward (15–20 gentle breaths).",
          "Step 3: Rest for 15 seconds with eyes closed and feel fresh warmth across your cheeks."
        ],
        hi: [
          "स्टेप 1: नाक से 4 सेकंड तक गहरी सांस अंदर लें और पेट को हल्का फुलाएं।",
          "स्टेप 2: पेट को हल्का अंदर खींचते हुए नाक से छोटे-छोटे झटके से सांस छोड़ें (15–20 बार)।",
          "स्टेप 3: आंखें बंद कर 15 सेकंड शांत बैठें और चेहरे पर ताज़गी महसूस करें।"
        ],
        bho: [
          "कदम 1: नाक से 4 सेकंड गहरा सांस भीतर लीं।",
          "कदम 2: पेट हल्का भीतर खींच के नाक से छोटा-छोटा सांस बाहर छोड़ीं (15–20 बेर)।",
          "कदम 3: आंख बंद कर के 15 सेकंड शांत रही आ ताजा गर्माहट महसूस करीं।"
        ],
        es: [
          "Paso 1: Inhala profundo por la nariz durante 4 segundos.",
          "Paso 2: Exhala en ráfagas nasales suaves llevando el abdomen hacia adentro (15–20 veces).",
          "Paso 3: Descansa 15 segundos con ojos cerrados sintiendo el flujo de energía."
        ],
        fr: [
          "Étape 1 : Inspirez profondément par le nez pendant 4 secondes.",
          "Étape 2 : Expirez par petites impulsions nasales douces en rentrant le ventre (15–20 fois).",
          "Étape 3 : Reposez-vous 15 secondes yeux fermés pour profiter de l'oxygénation."
        ]
      },
      benefits: {
        en: ["Fresh Oxygen Glow", "Stress Hormone Calm", "Clearer Skin Tone"],
        hi: ["ताज़ा ऑक्सीजन चमक", "तनाव हार्मोन में कमी", "साफ निखार"],
        bho: ["नेचुरल चमक", "तनाव कम", "साफ रंगत"],
        es: ["Brillo con Oxígeno", "Calma el Estrés", "Tono Más Claro"],
        fr: ["Éclat Oxygéné", "Anti-Stress", "Teint Plus Net"]
      },
      cues: {
        en: ["Inhale deeply through nose...", "Gentle rhythmic nasal exhales...", "Slow breath & face relax..."],
        hi: ["गहरी सांस अंदर लें...", "हल्के लयबद्ध श्वास छोड़ें...", "शांत सांस और आराम..."],
        bho: ["गहरा सांस भीतर लीं...", "हल्का लय में सांस छोड़ीं...", "चेहरा ढीला छोड़ के आराम..."],
        es: ["Inhala profundo...", "Exhalaciones nasales rítmicas...", "Respira lento y relaja..."],
        fr: ["Inspirez profondément...", "Expirations nasales rythmées...", "Respirez lentement..."]
      },
      svg: `<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="50" cy="28" r="13" stroke="#00F0FF" stroke-width="2.2" fill="rgba(0,240,255,0.08)"/><path d="M26 78c0-14 10-24 24-24s24 10 24 24" stroke="#0077CC" stroke-width="2.4" stroke-linecap="round"/><path d="M28 78c10-6 34-6 44 0" stroke="#10B981" stroke-width="2" stroke-linecap="round"/><path d="M50 38v10M43 44l7 5 7-5" stroke="#00F0FF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M24 30c6-4 10-4 13 0M76 30c-6-4-10-4-13 0" stroke="#10B981" stroke-width="1.8" stroke-linecap="round"/></svg>`
    },
    {
      id: "lion",
      durationLabel: { en: "60s • Hold 10s × 5 reps", hi: "60s • 10 सेकंड रोकें × 5 बार", bho: "60s • 10 सेकंड रोकीं × 5 बेर", es: "60s • Mantén 10s × 5", fr: "60s • Tenir 10s × 5" },
      title: { en: "Lion Pose (Simhasana)", hi: "सिंह मुद्रा / लायन पोज़ (सिंहासन)", bho: "शेर मुद्रा / सिंहासन", es: "Postura del León (Simhasana)", fr: "Posture du Lion (Simhasana)" },
      shortGoal: { en: "Releases facial tension, boosts blood circulation to cheeks & neck.", hi: "चेहरे का तनाव दूर कर गालों व गर्दन में रक्त प्रवाह बढ़ाता है।", bho: "चेहरा के तनाव हटा के गाल आ गर्दन में खून के बहाव बढ़ावेला।", es: "Libera tensión facial y activa circulación en mejillas y cuello.", fr: "Libère les tensions et relance la circulation des joues et du cou." },
      postureSetup: {
        en: "Sit kneeling or upright on a chair with clean hands resting firmly on your thighs, chest lifted, and spine long.",
        hi: "सीधे बैठें, साफ हाथ जांघों पर रखें और छाती थोड़ी ऊपर उठाएं।",
        bho: "सीधा बइठीं, साफ हाथ जांघ पर रखीं आ सीना हल्का ऊपर उठाईं।",
        es: "Siéntate erguido con manos limpias firmes sobre los muslos y espalda recta.",
        fr: "Asseyez-vous droit, mains propres sur les cuisses, poitrine ouverte."
      },
      steps: {
        en: [
          "Step 1: Take a deep breath in through your nose.",
          "Step 2: Open your mouth wide, stretch your tongue gently downward, and open your eyes wide while exhaling with a soft 'haaa' sound (hold 10 seconds).",
          "Step 3: Close mouth gently, breathe normally for 2 seconds, and repeat 5 times."
        ],
        hi: [
          "स्टेप 1: नाक से गहरी सांस अंदर भरें।",
          "स्टेप 2: मुंह खोलकर जीभ नीचे की ओर निकालें, आंखें बड़ी करें और 'हा...' ध्वनि के साथ सांस छोड़ें (10 सेकंड रोकें)।",
          "स्टेप 3: मुंह बंद कर 2 सेकंड सामान्य सांस लें और इसे 5 बार दोहराएं।"
        ],
        bho: [
          "कदम 1: नाक से गहरा सांस भीतर लीं।",
          "कदम 2: मुंह पूरा खोल के जीभ नीचे निकालीं, आंख बड़ा करीं आ 'हा...' आवाज के साथ सांस छोड़ीं (10 सेकंड)।",
          "कदम 3: मुंह बंद कर के 2 सेकंड आराम करीं, अइसहीं 5 बेर दोहराईं।"
        ],
        es: [
          "Paso 1: Inhala profundo por la nariz.",
          "Paso 2: Abre bien la boca, saca la lengua hacia abajo y abre los ojos exhalando con un suave 'haaa' (10 segundos).",
          "Paso 3: Relaja el rostro 2 segundos y repite 5 veces."
        ],
        fr: [
          "Étape 1 : Inspirez profondément par le nez.",
          "Étape 2 : Ouvrez grand la bouche, tirez la langue vers le bas, écarquillez les yeux en expirant un doux 'haaa' (10 secondes).",
          "Étape 3 : Relâchez 2 secondes et répétez 5 fois."
        ]
      },
      benefits: {
        en: ["Instant Cheek Circulation", "Jaw Tension Release", "Firm Neck Tone"],
        hi: ["गालों में तुरंत रक्त प्रवाह", "जबड़े का तनाव दूर", "गर्दन में कसाव"],
        bho: ["गाल में खून के बहाव", "जबड़ा के तनाव कम", "गर्दन मजबूत"],
        es: ["Circulación en Mejillas", "Alivia Mandíbula", "Tonifica el Cuello"],
        fr: ["Circulation Joues", "Détend la Mâchoire", "Tonifie le Cou"]
      },
      cues: {
        en: ["Deep inhale & lift chest...", "Stretch face wide & exhale 'haaa'...", "Relax jaw & reset softly..."],
        hi: ["गहरी सांस लें...", "चेहरा खोलें और 'हा...' छोड़ें...", "जबड़ा ढीला छोड़ें..."],
        bho: ["गहरा सांस लीं...", "मुंह खोल के 'हा...' छोड़ीं...", "जबड़ा ढीला छोड़ीं..."],
        es: ["Inhala profundo...", "Abre rostro y exhala 'haaa'...", "Relaja mandíbula..."],
        fr: ["Inspirez fort...", "Ouvrez le visage et expirez 'haaa'...", "Détendez la mâchoire..."]
      },
      svg: `<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg"><ellipse cx="50" cy="46" rx="22" ry="26" stroke="#00F0FF" stroke-width="2.2" fill="rgba(0,240,255,0.06)"/><circle cx="41" cy="39" r="3.5" stroke="#00F0FF" stroke-width="1.8"/><circle cx="59" cy="39" r="3.5" stroke="#00F0FF" stroke-width="1.8"/><ellipse cx="50" cy="56" rx="8" ry="6" stroke="#10B981" stroke-width="2"/><path d="M50 58v10" stroke="#10B981" stroke-width="3" stroke-linecap="round"/><path d="M22 46l-6-4M22 52l-7 2M78 46l6-4M78 52l7 2" stroke="#00F0FF" stroke-width="2" stroke-linecap="round"/></svg>`
    },
    {
      id: "fish",
      durationLabel: { en: "60s • Hold 10s × 5 reps", hi: "60s • 10 सेकंड रोकें × 5 बार", bho: "60s • 10 सेकंड रोकीं × 5 बेर", es: "60s • Mantén 10s × 5", fr: "60s • Tenir 10s × 5" },
      title: { en: "Fish Face & Cheek Lifter (Matsya Mudra)", hi: "फिश फेस व चीक लिफ्टर (मत्स्य मुद्रा)", bho: "फिश फेस आ गाल उठावे वाला मुद्रा", es: "Cara de Pez y Elevación de Mejillas", fr: "Visage Poisson & Lift des Joues" },
      shortGoal: { en: "Firms cheek muscles & reduces puffiness.", hi: "गाल की मांसपेशियों को टोन कर सूजन कम करता है।", bho: "गाल के मांसपेशी मजबूत कर के सूजन घटावेला।", es: "Reafirma las mejillas y reduce la hinchazón.", fr: "Raffermit les joues et dégonfle le visage." },
      postureSetup: {
        en: "Sit upright looking straight ahead at eye level with clean hands resting gently or lightly framing your cheekbones.",
        hi: "सामने देखकर सीधे बैठें; उंगलियां गालों के किनारे हल्की रख सकते हैं।",
        bho: "सीधा सामने देख के बइठीं आ साफ हाथ से गाल हल्का सहारा दीं।",
        es: "Siéntate mirando al frente con espalda recta y manos limpias.",
        fr: "Tenez-vous droit, regard devant vous, mains propres prêtes à soutenir."
      },
      steps: {
        en: [
          "Step 1: Gently suck both cheeks inward toward your teeth to make a 'fish face' pout.",
          "Step 2: Try to smile upward from the corners of your lips while holding the cheek suction for 10 seconds.",
          "Step 3: Puff cheeks lightly with air to relax for 2 seconds, then repeat 5 times."
        ],
        hi: [
          "स्टेप 1: दोनों गालों को अंदर दांतों की तरफ हल्का खींचें (फिश फेस बनाएं)।",
          "स्टेप 2: इसी मुद्रा में होंठों के कोनों से हल्की मुस्कान ऊपर की ओर उठाकर 10 सेकंड रोकें।",
          "स्टेप 3: गालों में हल्की हवा भरकर 2 सेकंड आराम दें और 5 बार दोहराएं।"
        ],
        bho: [
          "कदम 1: दूनो गाल हल्का भीतर खींच के मछरी जइसन मुंह बनाईं।",
          "कदम 2: ओही हालत में ओठ के कोना ऊपर मुस्कुरा के 10 सेकंड रोकीं।",
          "कदम 3: गाल में हवा भर के 2 सेकंड आराम दीं आ 5 बेर करीं।"
        ],
        es: [
          "Paso 1: Succiona ambas mejillas hacia adentro formando una 'cara de pez'.",
          "Paso 2: Intenta sonreír hacia arriba manteniendo las mejillas firmes 10 segundos.",
          "Paso 3: Infla ligeramente las mejillas 2 segundos para relajar y repite 5 veces."
        ],
        fr: [
          "Étape 1 : Aspirez doucement les joues vers l'intérieur pour former un 'visage poisson'.",
          "Étape 2 : Souriez vers le haut tout en maintenant l'aspiration pendant 10 secondes.",
          "Étape 3 : Gonflez doucement les joues 2 secondes pour détendre et répétez 5 fois."
        ]
      },
      benefits: {
        en: ["Toned Cheekbones", "Reduced Morning Puffiness", "Smile Line Support"],
        hi: ["गालों में कसावट", "सुबह की सूजन कम", "स्माइल लाइन सपोर्ट"],
        bho: ["गाल में कसाव", "सुबह के सूजन कम", "चेहरा सुडौल"],
        es: ["Pómulos Firmes", "Menos Hinchazón", "Soporte Facial"],
        fr: ["Pommettes Tonifiées", "Moins de Gonflement", "Soutien Sourire"]
      },
      cues: {
        en: ["Suck cheeks gently inward...", "Lift smile corners upward & hold...", "Soft puff release & breathe..."],
        hi: ["गाल अंदर की ओर खींचें...", "मुस्कान ऊपर उठाकर रोकें...", "गाल ढीले छोड़ें..."],
        bho: ["गाल भीतर खींचीं...", "हल्का ऊपर मुस्कुरा के रोकीं...", "सांस छोड़ीं आ ढीला करीं..."],
        es: ["Succiona mejillas suave...", "Eleva comisuras y mantén...", "Suelta suave y respira..."],
        fr: ["Aspirez les joues...", "Remontez le sourire et tenez...", "Relâchez en douceur..."]
      },
      svg: `<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg"><ellipse cx="50" cy="50" rx="22" ry="28" stroke="#00F0FF" stroke-width="2.2" fill="rgba(0,240,255,0.06)"/><path d="M36 52c4 4 4 10 0 13M64 52c-4 4-4 10 0 13" stroke="#10B981" stroke-width="2.2" stroke-linecap="round"/><ellipse cx="50" cy="60" rx="5" ry="3.5" stroke="#00F0FF" stroke-width="2"/><path d="M32 62l-6-8M68 62l6-8M26 54l4-2M74 54l-4-2" stroke="#10B981" stroke-width="2" stroke-linecap="round"/></svg>`
    },
    {
      id: "forehead",
      durationLabel: { en: "60s • Hold 10s × 5 reps", hi: "60s • 10 सेकंड रोकें × 5 बार", bho: "60s • 10 सेकंड रोकीं × 5 बेर", es: "60s • Mantén 10s × 5", fr: "60s • Tenir 10s × 5" },
      title: { en: "Forehead Smoother & Brow Relaxer", hi: "माथा स्मूदर व आइब्रो रिलैक्सर", bho: "माथा चिकन आ भौं आराम मुद्रा", es: "Alisador de Frente y Cejas", fr: "Lisseur Front & Détente Sourcils" },
      shortGoal: { en: "Relieves frown lines & eye strain.", hi: "माथे की सिलवटें और आंखों की थकान कम करता है।", bho: "माथा के सिकुड़न आ आंख के थकान दूर करेला।", es: "Alivia líneas de expresión y fatiga ocular.", fr: "Détend les rides du lion et la fatigue oculaire." },
      postureSetup: {
        en: "Wash hands cleanly first, apply a drop of CeraVe moisturizer on your forehead, and sit upright with dropped shoulders.",
        hi: "हाथ धोकर माथे पर हल्का मॉइस्चराइज़र लगाएं और कंधे ढीले रखकर बैठें।",
        bho: "साफ हाथ से माथा पर हल्का क्रीम लगा के सीधा बइठीं।",
        es: "Lava tus manos, pon una gota de hidratante en la frente y mantén hombros bajos.",
        fr: "Mains propres, appliquez un peu de crème sur le front, épaules basses."
      },
      steps: {
        en: [
          "Step 1: Place flat fingertips of both hands across the center of your forehead facing inward.",
          "Step 2: Sweep fingers outward slowly toward your temples with feather-light pressure (10 seconds per glide).",
          "Step 3: Rest index fingers gently above eyebrows for 10 seconds to relax frown tension; repeat 5 times."
        ],
        hi: [
          "स्टेप 1: दोनों हाथों की उंगलियां माथे के बीच में रखें।",
          "स्टेप 2: बहुत हल्के दबाव से उंगलियों को धीरे-धीरे कनपटी (बाहर) की ओर ले जाएं (10 सेकंड)।",
          "स्टेप 3: भौंहों के ऊपर उंगलियां रखकर तनाव ढीला करें और 5 बार दोहराएं।"
        ],
        bho: [
          "कदम 1: दूनो हाथ के उंगली माथा के बीच में रखीं।",
          "कदम 2: बहुत हल्का दबाव से उंगली बाहर कनपटी की तरफ सरकाईं (10 सेकंड)।",
          "कदम 3: भौं के ऊपर हल्का रख के तनाव कम करीं आ 5 बेर दोहराईं।"
        ],
        es: [
          "Paso 1: Coloca las yemas de ambas manos en el centro de la frente.",
          "Paso 2: Desliza suavemente hacia las sienes con presión muy ligera (10 segundos).",
          "Paso 3: Apoya los dedos sobre las cejas 10 segundos para soltar tensión; repite 5 veces."
        ],
        fr: [
          "Étape 1 : Placez le bout des doigts au centre du front.",
          "Étape 2 : Lissez lentement vers les tempes avec une pression très légère (10 secondes).",
          "Étape 3 : Posez les doigts au-dessus des sourcils 10s pour détendre ; répétez 5 fois."
        ]
      },
      benefits: {
        en: ["Relaxed Forehead", "Screen Eye-Strain Relief", "Smoother Brow Area"],
        hi: ["तनाव-मुक्त माथा", "स्क्रीन थकान से राहत", "चिकनी भौंहें"],
        bho: ["माथा हल्का", "मोबाइल-स्क्रीन थकान कम", "चेहरा शांत"],
        es: ["Frente Relajada", "Alivia Fatiga Visual", "Cejas Suaves"],
        fr: ["Front Détendu", "Soulage Fatigue Écrans", "Sourcils Lissés"]
      },
      cues: {
        en: ["Align fingertips at forehead center...", "Glide softly outward to temples...", "Hold gentle brow release..."],
        hi: ["माथे के बीच उंगलियां रखें...", "कनपटी की ओर हल्के से सरकाएं...", "भौंहों को आराम दें..."],
        bho: ["माथा के बीच उंगली रखीं...", "बाहर कनपटी तरफ सरकाईं...", "भौं ढीला छोड़ीं..."],
        es: ["Centra dedos en la frente...", "Desliza hacia las sienes...", "Relaja el entrecejo..."],
        fr: ["Doigts au centre du front...", "Glissez vers les tempes...", "Détendez les sourcils..."]
      },
      svg: `<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg"><ellipse cx="50" cy="52" rx="23" ry="29" stroke="#00F0FF" stroke-width="2.2" fill="rgba(0,240,255,0.06)"/><path d="M46 34H30M34 30l-5 4 5 4" stroke="#10B981" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M54 34h16M66 30l5 4-5 4" stroke="#10B981" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M35 46c4-2 8-2 11 0M54 46c3-2 7-2 11 0" stroke="#0077CC" stroke-width="2.2" stroke-linecap="round"/></svg>`
    },
    {
      id: "lymphatic",
      durationLabel: { en: "60s • 5 slow glides each side", hi: "60s • दोनों तरफ 5 धीमे ग्लाइड", bho: "60s • दूनो ओर 5 धीरे-धीरे ग्लाइड", es: "60s • 5 pases lentos por lado", fr: "60s • 5 lissages lents/côté" },
      title: { en: "Lymphatic Neck & Jawline Glide (Gua Sha / Fingers)", hi: "लिम्फैटिक नेक व जॉलाइन ग्लाइड", bho: "गर्दन आ जबड़ा लिम्फैटिक ग्लाइड", es: "Deslizamiento Linfático de Cuello y Mandíbula", fr: "Drainage Cou & Mâchoire (Doigts / Gua Sha)" },
      shortGoal: { en: "Drains fluid retention & sharpens jawline.", hi: "अतिरिक्त पानी/सूजन निकालकर जॉलाइन को निखारता है।", bho: "सूजन निकाल के जबड़ा के आकार निखारेला।", es: "Drena líquidos retenidos y define la mandíbula.", fr: "Draine la rétention d'eau et sculpte l'ovale." },
      postureSetup: {
        en: "Always wash hands & apply CeraVe Moisturising Lotion first so fingers or Gua Sha glide without pulling dry skin.",
        hi: "हमेशा हाथ धोकर पहले CeraVe लोशन लगाएं ताकि उंगलियां त्वचा को खींचें नहीं।",
        bho: "साफ हाथ आ हल्का लोशन लगा के शुरू करीं ताकि त्वचा ना खिंचे।",
        es: "Aplica siempre loción CeraVe primero para deslizar sin tirar de la piel.",
        fr: "Appliquez toujours une lotion CeraVe pour glisser sans tirer la peau."
      },
      steps: {
        en: [
          "Step 1: Hook index & middle knuckles lightly at the center of your chin.",
          "Step 2: Glide upward along the jawline toward your earlobes with feather-light pressure (5 glides).",
          "Step 3: Sweep softly downward along the sides of your neck toward your collarbone to drain fluid."
        ],
        hi: [
          "स्टेप 1: ठोड़ी के बीच में तर्जनी और मध्यमा उंगली हल्के से रखें।",
          "स्टेप 2: जॉलाइन के सहारे कान के नीचे तक हल्के दबाव से ऊपर ले जाएं (5 बार)।",
          "स्टेप 3: अंत में कान के नीचे से गर्दन के किनारे होते हुए कॉलरबोन तक हल्के से नीचे स्वाइप करें।"
        ],
        bho: [
          "कदम 1: ठोड़ी के बीच में दु उंगली हल्का से रखीं।",
          "कदम 2: जबड़ा के किनारे से कान के नीचे तक ऊपर सरकाईं (5 बेर)।",
          "कदम 3: कान के नीचे से गर्दन के किनारे धीरे-धीरे नीचे की तरफ ले जाईं।"
        ],
        es: [
          "Paso 1: Coloca los nudillos suavemente en el centro de la barbilla.",
          "Paso 2: Desliza hacia arriba siguiendo la mandíbula hasta las orejas (5 veces).",
          "Paso 3: Baja suave por los lados del cuello hasta la clavícula para drenar."
        ],
        fr: [
          "Étape 1 : Placez vos phalanges doucement au centre du menton.",
          "Étape 2 : Glissez vers le haut le long de la mâchoire jusqu'aux oreilles (5 fois).",
          "Étape 3 : Descendez doucement sur les côtés du cou vers la clavicule pour drainer."
        ]
      },
      benefits: {
        en: ["Lymphatic Drainage", "Less Jaw Puffiness", "Sculpted Contour"],
        hi: ["लिम्फैटिक ड्रेनेज", "सूजन में कमी", "शार्प जॉलाइन"],
        bho: ["सूजन में आराम", "साफ जॉलाइन", "हल्कापन"],
        es: ["Drenaje Linfático", "Menos Hinchazón", "Óvalo Definido"],
        fr: ["Drainage Lymphatique", "Moins de Poches", "Ovale Sculpté"]
      },
      cues: {
        en: ["Glide chin upward to ears...", "Sweep neck down to collarbone...", "Switch sides gently & breathe..."],
        hi: ["ठोड़ी से कान की ओर ग्लाइड करें...", "गर्दन के किनारे नीचे स्वाइप करें...", "दूसरी ओर दोहराएं..."],
        bho: ["ठोड़ी से कान तक ऊपर सरकाईं...", "गर्दन के किनारे नीचे ले जाईं...", "दूसरा तरफ दोहराईं..."],
        es: ["Desliza de barbilla a orejas...", "Baja suave por el cuello...", "Cambia de lado respirando..."],
        fr: ["Glissez du menton aux oreilles...", "Descendez le long du cou...", "Changez de côté en douceur..."]
      },
      svg: `<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M30 40c0 16 8 27 20 30 12-3 20-14 20-30" stroke="#00F0FF" stroke-width="2.2" stroke-linecap="round"/><path d="M40 70v16M60 70v16" stroke="#0077CC" stroke-width="2.2" stroke-linecap="round"/><path d="M50 66l-18-13M34 49l-3 5 5 1" stroke="#10B981" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M50 66l18-13M66 49l3 5-5 1" stroke="#10B981" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M27 57v22M24 75l3 5 3-5M73 57v22M70 75l3 5 3-5" stroke="#00F0FF" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`
    },
    {
      id: "inverted",
      durationLabel: { en: "60s • Relaxed static hold", hi: "60s • शांत होल्ड", bho: "60s • आराम से होल्ड", es: "60s • Postura estática", fr: "60s • Maintien calme" },
      title: { en: "Viparita Karani (Legs-Up-The-Wall Pose)", hi: "विपरीत करणी (दीवार के सहारे पैर ऊपर)", bho: "विपरीत करणी (दीवार सहारे पैर ऊपर)", es: "Viparita Karani (Piernas en la Pared)", fr: "Viparita Karani (Jambes au Mur)" },
      shortGoal: { en: "Increases nutrient-rich blood flow to facial skin.", hi: "चेहरे की त्वचा तक पोषक रक्त प्रवाह बढ़ाता है।", bho: "चेहरा तक पोषण वाला खून के बहाव बढ़ावेला।", es: "Aumenta el flujo sanguíneo nutritivo hacia el rostro.", fr: "Favorise l'afflux sanguin nutritif vers le visage." },
      postureSetup: {
        en: "Lie comfortably on a yoga mat or bed next to a wall, lower back supported, shoulders relaxed, and chin slightly tucked.",
        hi: "दीवार के पास चटाई या बिस्तर पर पीठ के बल आराम से लेटें, कंधे और गर्दन ढीले रखें।",
        bho: "दीवार के किनारे आराम से पीठ के बल लेटीं आ कंधा ढीला रखीं।",
        es: "Acuéstate cómodo junto a una pared con espalda apoyada y hombros relajados.",
        fr: "Allongez-vous près d'un mur, dos soutenu, épaules et nuque détendues."
      },
      steps: {
        en: [
          "Step 1: Swing both legs softly upward to rest straight against the wall while your back lies flat.",
          "Step 2: Rest palms face-up beside your hips, close your eyes, and breathe slowly (4s inhale, 6s exhale).",
          "Step 3: Hold for 60 seconds, then bend knees and roll gently to one side before sitting up."
        ],
        hi: [
          "स्टेप 1: दोनों पैरों को दीवार के सहारे ऊपर टिका दें और पीठ ज़मीन पर सीधी रखें।",
          "स्टेप 2: हथेलियां ऊपर की ओर खोलकर बगल में रखें, आंखें बंद कर धीमी सांस लें।",
          "स्टेप 3: 60 सेकंड रुकें, फिर घुटने मोड़कर करवट लेते हुए धीरे से उठें।"
        ],
        bho: [
          "कदम 1: दूनो गोड़ दीवार के सहारे ऊपर रखीं आ पीठ सीधा रखीं।",
          "कदम 2: हाथ आराम से बगल में रखीं, आंख बंद कर के धीरे-धीरे सांस लीं।",
          "कदम 3: 60 सेकंड बाद ठेहुना मोड़ के करवट से धीरे-धीरे उठीं।"
        ],
        es: [
          "Paso 1: Apoya ambas piernas rectas hacia arriba contra la pared con espalda plana.",
          "Paso 2: Relaja brazos a los lados, cierra ojos y respira lento (4s inhala, 6s exhala).",
          "Paso 3: Mantén 60 segundos y dobla rodillas suavemente antes de incorporarte."
        ],
        fr: [
          "Étape 1 : Appuyez les deux jambes à la verticale contre le mur, dos bien à plat.",
          "Étape 2 : Bras détendus paumes vers le ciel, respirez lentement (4s inspir, 6s expir).",
          "Étape 3 : Tenez 60 secondes puis pliez les genoux sur le côté avant de vous relever."
        ]
      },
      benefits: {
        en: ["Nutrient Blood Flow", "Deep Cortisol Reset", "Morning Radiance"],
        hi: ["पोषक रक्त प्रवाह", "गहरी शांति व आराम", "सुबह की चमक"],
        bho: ["पोषण वाला खून बहाव", "दिमाग शांत", "चेहरा पर रौनक"],
        es: ["Flujo Nutritivo", "Calma Profunda", "Luminosidad Natural"],
        fr: ["Afflux Nutritif", "Détente Profonde", "Éclat Naturel"]
      },
      cues: {
        en: ["Rest legs gently up the wall...", "Slow 4s inhale, 6s calm exhale...", "Bend knees & roll softly to rise..."],
        hi: ["दीवार पर पैर आराम से टिकाएं...", "धीमी गहरी सांस लेते रहें...", "धीरे से करवट लेकर उठने की तैयारी..."],
        bho: ["दीवार पर गोड़ आराम से रखीं...", "धीरे-धीरे सांस लेत रहीं...", "धीरे से करवट लेके उठीं..."],
        es: ["Apoya piernas en la pared...", "Inhala 4s, exhala 6s lento...", "Dobla rodillas suavemente..."],
        fr: ["Jambes posées au mur...", "Inspirez 4s, expirez 6s...", "Pliez les genoux doucement..."]
      },
      svg: `<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg"><line x1="76" y1="14" x2="76" y2="82" stroke="#334155" stroke-width="3" stroke-linecap="round"/><path d="M22 76h46V22" stroke="#00F0FF" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="20" cy="72" r="7" stroke="#10B981" stroke-width="2.2" fill="rgba(16,185,129,0.12)"/><path d="M62 34v18M58 48l4 5 4-5M46 70H32M36 66l-5 4 5 4" stroke="#10B981" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`
    }
  ];

  const MATCHED_YOGA_BY_SKIN = {
    oily: ["kapalbhati", "forehead", "lymphatic"],
    dry: ["inverted", "fish", "kapalbhati"],
    sensitive: ["kapalbhati", "forehead", "lion"],
    balanced: ["lymphatic", "fish", "lion"]
  };

  /* ------------------------------------------------------------------------
     9. DOM ELEMENTS
     ------------------------------------------------------------------------ */
  const els = {
    langDropdown: document.getElementById("langDropdown"),
    langTriggerBtn: document.getElementById("langTriggerBtn"),
    langCurrentCode: document.getElementById("langCurrentCode"),
    langOptions: document.querySelectorAll(".lang-option"),

    mobileMenuBtn: document.getElementById("mobileMenuBtn"),
    mobileNavDrawer: document.getElementById("mobileNavDrawer"),
    views: document.querySelectorAll(".app-view"),
    viewTriggers: document.querySelectorAll("[data-view]"),

    livingHexCard: document.getElementById("livingHexCard"),
    btnHexEmblem: document.getElementById("btnHexEmblem"),
    btnCycleCeramide: document.getElementById("btnCycleCeramide"),
    hexHotspots: document.querySelectorAll(".hex-hotspot"),
    telTabs: document.querySelectorAll(".tel-tab"),
    ceramideTelemetryDetail: document.getElementById("ceramideTelemetryDetail"),
    navbarBrandLogo: document.getElementById("navbarBrandLogo"),

    weatherLocationName: document.getElementById("weatherLocationName"),
    weatherUvValue: document.getElementById("weatherUvValue"),
    weatherHumidityValue: document.getElementById("weatherHumidityValue"),
    weatherTempValue: document.getElementById("weatherTempValue"),
    weatherSkinAdvice: document.getElementById("weatherSkinAdvice"),
    btnDetectLocation: document.getElementById("btnDetectLocation"),

    btnStartCamera: document.getElementById("btnStartCamera"),
    skinFileInput: document.getElementById("skinFileInput"),
    btnTrySampleFace: document.getElementById("btnTrySampleFace"),
    scannerViewport: document.getElementById("scannerViewport"),
    viewportPlaceholder: document.getElementById("viewportPlaceholder"),
    webcamVideo: document.getElementById("webcamVideo"),
    previewCanvas: document.getElementById("previewCanvas"),
    analysisCanvas: document.getElementById("analysisCanvas"),
    faceTargetBox: document.getElementById("faceTargetBox"),
    faceTargetLabel: document.getElementById("faceTargetLabel"),
    laserScanOverlay: document.getElementById("laserScanOverlay"),
    laserStatusText: document.getElementById("laserStatusText"),
    cameraActionGroup: document.getElementById("cameraActionGroup"),
    btnCaptureScan: document.getElementById("btnCaptureScan"),
    btnStopCamera: document.getElementById("btnStopCamera"),

    invalidImageAlert: document.getElementById("invalidImageAlert"),
    invalidAlertReason: document.getElementById("invalidAlertReason"),
    resultsIdleCard: document.getElementById("resultsIdleCard"),
    scanResultCard: document.getElementById("scanResultCard"),
    btnResetScan: document.getElementById("btnResetScan"),
    resDetectorBadge: document.getElementById("resDetectorBadge"),
    resSkinType: document.getElementById("resSkinType"),
    resHydrationScore: document.getElementById("resHydrationScore"),
    resHydrationBar: document.getElementById("resHydrationBar"),
    resBarrierHealth: document.getElementById("resBarrierHealth"),
    resBarrierBar: document.getElementById("resBarrierBar"),
    resPlainSummary: document.getElementById("resPlainSummary"),
    resEatList: document.getElementById("resEatList"),
    resAvoidList: document.getElementById("resAvoidList"),
    btnSyncToDailyRoutine: document.getElementById("btnSyncToDailyRoutine"),

    filterPills: document.querySelectorAll(".filter-pill[data-filter]"),
    issuesGrid: document.getElementById("issuesGrid"),
    solutionBreakdown: document.getElementById("solutionBreakdown"),

    focusChips: document.querySelectorAll(".focus-chip"),
    btnRoutineAm: document.getElementById("btnRoutineAm"),
    btnRoutinePm: document.getElementById("btnRoutinePm"),
    routineProgressLabel: document.getElementById("routineProgressLabel"),
    routineProgressFill: document.getElementById("routineProgressFill"),
    routineStepsGrid: document.getElementById("routineStepsGrid"),

    vitaminsGrid: document.getElementById("vitaminsGrid"),
    serumSelectA: document.getElementById("serumSelectA"),
    serumSelectB: document.getElementById("serumSelectB"),
    pairingResultBox: document.getElementById("pairingResultBox"),

    dietFilterPills: document.querySelectorAll(".filter-pill[data-diet-goal]"),
    dietEatGrid: document.getElementById("dietEatGrid"),
    dietAvoidGrid: document.getElementById("dietAvoidGrid"),
    waterGlassesRow: document.getElementById("waterGlassesRow"),
    waterCountLabel: document.getElementById("waterCountLabel"),

    fitzSwatchesGrid: document.getElementById("fitzSwatchesGrid"),
    fitzActiveBanner: document.getElementById("fitzActiveBanner"),
    btnFitzAutoDetect: document.getElementById("btnFitzAutoDetect"),
    scanPillarTabs: document.getElementById("scanPillarTabs"),
    resMelaninBox: document.getElementById("resMelaninBox"),
    resAmPmRoutineGrid: document.getElementById("resAmPmRoutineGrid"),
    resMatchedYogaList: document.getElementById("resMatchedYogaList"),
    yogaGrid: document.getElementById("yogaGrid"),

    btnToggleNovaChat: document.getElementById("btnToggleNovaChat"),
    btnCloseNovaChat: document.getElementById("btnCloseNovaChat"),
    novaChatWindow: document.getElementById("novaChatWindow"),
    novaMessages: document.getElementById("novaMessages"),
    novaQuickChips: document.getElementById("novaQuickChips"),
    novaChatForm: document.getElementById("novaChatForm"),
    novaChatInput: document.getElementById("novaChatInput")
  };

  /* ------------------------------------------------------------------------
     10. HELPERS & SPOTLIGHT TRACKING
     ------------------------------------------------------------------------ */
  function t(path) {
    const parts = path.split(".");
    let cur = I18N[state.lang] || I18N.en;
    for (const p of parts) {
      if (cur && Object.prototype.hasOwnProperty.call(cur, p)) {
        cur = cur[p];
      } else {
        cur = null;
        break;
      }
    }
    if (cur !== null && cur !== undefined) return cur;
    let enCur = I18N.en;
    for (const p of parts) enCur = enCur ? enCur[p] : null;
    return enCur ?? path;
  }

  function initSpotlightHover() {
    document.addEventListener("pointermove", (e) => {
      const target = e.target.closest(".spotlight-card");
      if (!target) return;
      const rect = target.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      target.style.setProperty("--mouse-x", `${x.toFixed(1)}%`);
      target.style.setProperty("--mouse-y", `${y.toFixed(1)}%`);
    });
  }

  /* ------------------------------------------------------------------------
     11. MULTI-PAGE / TABBED SPA VIEW NAVIGATION
     ------------------------------------------------------------------------ */
  function switchView(viewId, updateHash = true) {
    if (!VALID_VIEWS.includes(viewId)) viewId = "home";
    state.activeView = viewId;

    if (viewId !== "face-scan") {
      stopWebcamStream();
    } else {
      ensureMediaPipeDetector();
    }

    els.views.forEach((sec) => {
      const match = sec.getAttribute("data-view-panel") === viewId;
      sec.classList.toggle("active", match);
    });

    document.querySelectorAll(".nav-link, .mobile-nav-link, .footer-links a").forEach((link) => {
      link.classList.toggle("active", link.getAttribute("data-view") === viewId);
    });

    els.mobileNavDrawer.classList.remove("open");
    els.mobileMenuBtn.setAttribute("aria-expanded", "false");

    if (updateHash) {
      try {
        history.replaceState(null, "", `#${viewId}`);
      } catch {
        // Ignore history restrictions in sandboxed origins
      }
    }

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function initViewNavigation() {
    els.mobileMenuBtn.addEventListener("click", () => {
      const isOpen = els.mobileNavDrawer.classList.toggle("open");
      els.mobileMenuBtn.setAttribute("aria-expanded", String(isOpen));
      els.mobileNavDrawer.setAttribute("aria-hidden", String(!isOpen));
    });

    document.addEventListener("click", (e) => {
      const trigger = e.target.closest("[data-view]");
      if (!trigger) return;
      const viewId = trigger.getAttribute("data-view");
      if (!VALID_VIEWS.includes(viewId)) return;
      e.preventDefault();
      switchView(viewId);

      // Clicking the navbar brand emblem also pulses & cycles Ceramides Telemetry
      if (trigger.id === "navbarBrandLogo") {
        cycleCeramideTelemetry();
      }
    });

    window.addEventListener("hashchange", () => {
      const hashView = window.location.hash.replace("#", "");
      if (VALID_VIEWS.includes(hashView)) {
        switchView(hashView, false);
      }
    });

    const initialHash = window.location.hash.replace("#", "");
    if (VALID_VIEWS.includes(initialHash)) {
      switchView(initialHash, false);
    }
  }

  /* ------------------------------------------------------------------------
     12. LIVING INTERACTIVE HEXAGONAL EMBLEM & 3 CERAMIDES TELEMETRY
     ------------------------------------------------------------------------ */
  const CERAMIDE_ORDER = ["eop", "np", "ap", "mve"];

  function renderCeramideTelemetry() {
    const key = state.activeCeramide;
    const item = CERAMIDE_TELEMETRY[key] || CERAMIDE_TELEMETRY.eop;
    const lang = state.lang;

    els.hexHotspots.forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-ceramide") === key);
    });
    els.telTabs.forEach((tab) => {
      tab.classList.toggle("active", tab.getAttribute("data-ceramide") === key);
    });

    els.ceramideTelemetryDetail.innerHTML = `
      <strong>${item.title[lang] || item.title.en}</strong>
      <p>${item.desc[lang] || item.desc.en}</p>
    `;
  }

  function cycleCeramideTelemetry() {
    const idx = CERAMIDE_ORDER.indexOf(state.activeCeramide);
    state.activeCeramide = CERAMIDE_ORDER[(idx + 1) % CERAMIDE_ORDER.length];
    renderCeramideTelemetry();
    els.livingHexCard.classList.add("sonar-active");
    setTimeout(() => els.livingHexCard.classList.remove("sonar-active"), 1800);
  }

  function initInteractiveHexEmblem() {
    // 3D pointer tilt on Living Hex Card
    els.livingHexCard.addEventListener("pointermove", (e) => {
      const rect = els.livingHexCard.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      els.livingHexCard.style.setProperty("--tilt-y", `${(nx * 10).toFixed(2)}deg`);
      els.livingHexCard.style.setProperty("--tilt-x", `${(-ny * 10).toFixed(2)}deg`);
    });

    els.livingHexCard.addEventListener("pointerleave", () => {
      els.livingHexCard.style.setProperty("--tilt-x", "0deg");
      els.livingHexCard.style.setProperty("--tilt-y", "0deg");
    });

    els.btnHexEmblem.addEventListener("click", cycleCeramideTelemetry);
    els.btnCycleCeramide.addEventListener("click", cycleCeramideTelemetry);

    [...els.hexHotspots, ...els.telTabs].forEach((btn) => {
      const selectKey = () => {
        state.activeCeramide = btn.getAttribute("data-ceramide");
        renderCeramideTelemetry();
        els.livingHexCard.classList.add("sonar-active");
      };
      btn.addEventListener("click", selectKey);
      btn.addEventListener("mouseenter", selectKey);
    });

    renderCeramideTelemetry();
  }

  /* ------------------------------------------------------------------------
     13. 5-LANGUAGE SWITCHER
     ------------------------------------------------------------------------ */
  function applyTranslations() {
    document.documentElement.lang = LANG_META[state.lang].htmlLang;
    els.langCurrentCode.textContent = LANG_META[state.lang].code;

    document.querySelectorAll("[data-i18n]").forEach((node) => {
      const key = node.getAttribute("data-i18n");
      const val = t(key);
      if (typeof val === "string") {
        if (val.includes("<strong>")) node.innerHTML = val;
        else node.textContent = val;
      }
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach((node) => {
      const val = t(node.getAttribute("data-i18n-placeholder"));
      if (typeof val === "string") node.placeholder = val;
    });

    renderCeramideTelemetry();
    renderWeatherPanel();
    renderFitzpatrickSelector();
    if (state.lastScanValid && state.lastScanMetrics) {
      renderScanResult(state.lastScanMetrics);
    }
    if (state.lastFaceBox && state.lastFaceSrcDims) {
      renderFaceTargetBox(state.lastFaceBox, state.lastFaceSrcDims.w, state.lastFaceSrcDims.h);
    }
    renderIssuesGrid();
    renderSolutionBreakdown();
    renderDailyRoutine();
    renderVitaminsGrid();
    renderPairingResult();
    renderDietSection();
    renderYogaGrid();
    renderQuickChatChips();
  }

  function initLanguageDropdown() {
    els.langTriggerBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const isOpen = els.langDropdown.classList.toggle("open");
      els.langTriggerBtn.setAttribute("aria-expanded", String(isOpen));
    });

    els.langOptions.forEach((opt) => {
      opt.addEventListener("click", () => {
        const chosen = opt.getAttribute("data-lang");
        if (!chosen || !I18N[chosen]) return;
        state.lang = chosen;

        els.langOptions.forEach((btn) => {
          const match = btn.getAttribute("data-lang") === chosen;
          btn.classList.toggle("active", match);
          btn.setAttribute("aria-selected", String(match));
        });

        els.langDropdown.classList.remove("open");
        els.langTriggerBtn.setAttribute("aria-expanded", "false");
        applyTranslations();
      });
    });

    document.addEventListener("click", (e) => {
      if (!els.langDropdown.contains(e.target)) {
        els.langDropdown.classList.remove("open");
        els.langTriggerBtn.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* ------------------------------------------------------------------------
     14. REAL-TIME SKIN WEATHER (OPEN-METEO API + FALLBACK)
     ------------------------------------------------------------------------ */
  async function fetchWeather(lat = 28.6139, lon = 77.209, userInitiated = false) {
    const url =
      `https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(4)}&longitude=${lon.toFixed(4)}` +
      `&current=temperature_2m,relative_humidity_2m,uv_index&hourly=uv_index&forecast_days=1&timezone=auto`;

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 5000);
      const res = await fetch(url, { signal: controller.signal });
      clearTimeout(timeout);

      if (!res.ok) throw new Error("Weather fetch failed");
      const data = await res.json();

      const temp = Math.round(data.current?.temperature_2m ?? 27);
      const humidity = Math.round(data.current?.relative_humidity_2m ?? 54);
      let uv = data.current?.uv_index;
      if (uv === undefined || uv === null) {
        const hour = new Date().getHours();
        uv = data.hourly?.uv_index?.[hour] ?? 5.2;
      }

      state.weather = {
        uv: Number(Number(uv).toFixed(1)),
        humidity,
        temp,
        locationLabel: userInitiated ? t("weather.locUser") : t("weather.locDefault"),
        isLive: true
      };
    } catch {
      state.weather = {
        uv: 5.4,
        humidity: 54,
        temp: 27,
        locationLabel: t("weather.locFallback"),
        isLive: false
      };
    }
    renderWeatherPanel();
  }

  function renderWeatherPanel() {
    const { uv, humidity, temp, locationLabel } = state.weather;
    const uvTag = uv >= 6 ? t("weather.uvHigh") : uv >= 3 ? t("weather.uvMod") : t("weather.uvLow");

    els.weatherUvValue.textContent = `${uv} • ${uvTag}`;
    els.weatherHumidityValue.textContent = `${humidity}%`;
    els.weatherTempValue.textContent = `${temp}°C`;
    els.weatherLocationName.textContent = locationLabel || t("weather.locDefault");

    let adviceKey = "weather.adviceBalanced";
    if (uv >= 6) adviceKey = "weather.adviceHighUv";
    else if (humidity < 40) adviceKey = "weather.adviceDryAir";
    else if (humidity >= 70 && temp >= 27) adviceKey = "weather.adviceHumidHeat";
    els.weatherSkinAdvice.textContent = t(adviceKey);
  }

  function initWeather() {
    fetchWeather(28.6139, 77.209, false);
    els.btnDetectLocation.addEventListener("click", () => {
      if (!navigator.geolocation) {
        fetchWeather(28.6139, 77.209, false);
        return;
      }
      els.weatherSkinAdvice.textContent = t("weather.loading");
      navigator.geolocation.getCurrentPosition(
        (pos) => fetchWeather(pos.coords.latitude, pos.coords.longitude, true),
        () => fetchWeather(28.6139, 77.209, false),
        { timeout: 6000 }
      );
    });
  }

  /* ------------------------------------------------------------------------
     15. HYBRID FACE DETECTOR (MEDIAPIPE CDN + CENTER-WEIGHTED FALLBACK)
     ------------------------------------------------------------------------ */
  async function ensureMediaPipeDetector() {
    if (state.mpDetector || state.mpLoadAttempted || !navigator.onLine) return state.mpDetector;
    state.mpLoadAttempted = true;

    try {
      const loadWithTimeout = Promise.race([
        (async () => {
          const visionMod = await import("https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs");
          const fileset = await visionMod.FilesetResolver.forVisionTasks(
            "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm"
          );
          return visionMod.FaceDetector.createFromOptions(fileset, {
            baseOptions: {
              modelAssetPath:
                "https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite",
              delegate: "CPU"
            },
            runningMode: "IMAGE",
            minDetectionConfidence: 0.42
          });
        })(),
        new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), 4500))
      ]);

      state.mpDetector = await loadWithTimeout;
    } catch {
      state.mpDetector = null;
    }
    return state.mpDetector;
  }

  function stopWebcamStream() {
    if (state.cameraStream) {
      state.cameraStream.getTracks().forEach((tr) => tr.stop());
      state.cameraStream = null;
    }
    els.webcamVideo.srcObject = null;
    els.webcamVideo.classList.add("hidden");
    els.cameraActionGroup.classList.add("hidden");
  }

  function hideFaceTargetBox() {
    els.faceTargetBox.classList.add("hidden");
    state.lastFaceBox = null;
    state.lastFaceSrcDims = null;
  }

  function renderFaceTargetBox(normBox, srcW, srcH) {
    if (!normBox || !srcW || !srcH) return;
    state.lastFaceBox = normBox;
    state.lastFaceSrcDims = { w: srcW, h: srcH };

    const vpW = els.scannerViewport.clientWidth || 480;
    const vpH = els.scannerViewport.clientHeight || 360;
    const scale = Math.min(vpW / srcW, vpH / srcH);
    const drawW = srcW * scale;
    const drawH = srcH * scale;
    const offX = (vpW - drawW) / 2;
    const offY = (vpH - drawH) / 2;

    const left = Math.max(8, offX + normBox.x * drawW);
    const top = Math.max(8, offY + normBox.y * drawH);
    const width = Math.min(vpW - left - 8, Math.max(48, normBox.w * drawW));
    const height = Math.min(vpH - top - 8, Math.max(48, normBox.h * drawH));

    els.faceTargetBox.style.left = `${((left / vpW) * 100).toFixed(2)}%`;
    els.faceTargetBox.style.top = `${((top / vpH) * 100).toFixed(2)}%`;
    els.faceTargetBox.style.width = `${((width / vpW) * 100).toFixed(2)}%`;
    els.faceTargetBox.style.height = `${((height / vpH) * 100).toFixed(2)}%`;
    els.faceTargetLabel.textContent = t("scan.faceLockedTag");
    els.faceTargetBox.classList.remove("hidden");
  }

  function resetScanVisuals() {
    els.invalidImageAlert.classList.add("hidden");
    els.scanResultCard.classList.add("hidden");
    els.resultsIdleCard.classList.remove("hidden");
    els.laserScanOverlay.classList.add("hidden");
    hideFaceTargetBox();
    state.lastScanValid = false;
  }

  function showInvalidFaceAlert(reasonKey) {
    hideFaceTargetBox();
    els.resultsIdleCard.classList.add("hidden");
    els.scanResultCard.classList.add("hidden");
    els.invalidAlertReason.textContent = t(`scan.${reasonKey}`);
    els.invalidImageAlert.classList.remove("hidden");
    state.lastScanValid = false;
  }

  /**
   * Multi-Stage Face & Skin Detector:
   * 1) Sanity frame check (dark, blown-out white, flat blank screen).
   * 2) MediaPipe FaceDetector (CPU delegate) + Browser FaceDetector API when available.
   * 3) Center-Weighted Multi-Zone Portrait Detector scanning central 55% zone
   *    (x: 22% to 78%, y: 12% to 88%) across ALL Fitzpatrick I-VI tones, with
   *    8% minimum center skin-cluster threshold + natural tonal contrast & texture check.
   */
  async function validateAndAnalyzeFace(sourceCanvas) {
    const w = 180;
    const h = Math.max(100, Math.min(180, Math.round((sourceCanvas.height / sourceCanvas.width) * w) || 135));

    const aCanvas = els.analysisCanvas;
    aCanvas.width = w;
    aCanvas.height = h;
    const ctx = aCanvas.getContext("2d", { willReadFrequently: true });
    ctx.drawImage(sourceCanvas, 0, 0, w, h);

    const img = ctx.getImageData(0, 0, w, h);
    const data = img.data;
    const totalPixels = w * h;

    let nearBlack = 0;
    let nearWhite = 0;
    let lumaSum = 0;
    let lumaSqSum = 0;
    let validAlphaCount = 0;

    // Central 55% portrait zone (x: 22%..78%, y: 12%..88%)
    const cxMin = Math.floor(w * 0.22);
    const cxMax = Math.ceil(w * 0.78);
    const cyMin = Math.floor(h * 0.12);
    const cyMax = Math.ceil(h * 0.88);

    let centerTotal = 0;
    let centerSkin = 0;
    let centerBlueGreen = 0;

    let skinMinX = w;
    let skinMaxX = 0;
    let skinMinY = h;
    let skinMaxY = 0;

    let skinLumaSum = 0;
    let skinLumaSqSum = 0;
    let skinEdgeHigh = 0;

    let tZoneBright = 0;
    let tZoneTotal = 0;
    let cheekWarmCrSum = 0;
    let cheekTotal = 0;

    const lumaMap = new Float32Array(totalPixels);
    const skinMask = new Uint8Array(totalPixels);

    for (let y = 0; y < h; y++) {
      const inCenterY = y >= cyMin && y <= cyMax;
      for (let x = 0; x < w; x++) {
        const idx = y * w + x;
        const p = idx * 4;
        const a = data[p + 3];
        if (a < 100) continue;
        validAlphaCount++;

        const r = data[p];
        const g = data[p + 1];
        const b = data[p + 2];

        const luma = 0.299 * r + 0.587 * g + 0.114 * b;
        lumaMap[idx] = luma;
        lumaSum += luma;
        lumaSqSum += luma * luma;

        if (luma < 20) nearBlack++;
        if (luma > 246) nearWhite++;

        const cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b;
        const cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;

        const max = Math.max(r, g, b);
        const min = Math.min(r, g, b);
        const delta = max - min;
        const sat = max === 0 ? 0 : delta / max;

        let hue = 0;
        if (delta > 0) {
          if (max === r) hue = ((g - b) / delta) % 6;
          else if (max === g) hue = (b - r) / delta + 2;
          else hue = (r - g) / delta + 4;
          hue *= 60;
          if (hue < 0) hue += 360;
        }

        // Inclusive Fitzpatrick I-VI human skin chromaticity locus
        const isSkin =
          luma >= 22 &&
          luma <= 248 &&
          cb >= 76 &&
          cb <= 129 &&
          cr >= 129 &&
          cr <= 176 &&
          cr - cb >= 6 &&
          r >= g - 6 &&
          r > b + 2 &&
          sat >= 0.08 &&
          sat <= 0.76 &&
          (hue <= 52 || hue >= 338);

        if (isSkin) {
          skinMask[idx] = 1;
        }

        if (inCenterY && x >= cxMin && x <= cxMax) {
          centerTotal++;
          if (isSkin) {
            centerSkin++;
            skinLumaSum += luma;
            skinLumaSqSum += luma * luma;
            if (x < skinMinX) skinMinX = x;
            if (x > skinMaxX) skinMaxX = x;
            if (y < skinMinY) skinMinY = y;
            if (y > skinMaxY) skinMaxY = y;

            const nx = x / w;
            const ny = y / h;
            if (nx >= 0.38 && nx <= 0.62 && ny >= 0.2 && ny <= 0.56) {
              tZoneTotal++;
              if (luma > 188 && sat < 0.32) tZoneBright++;
            }
            if (ny >= 0.4 && ny <= 0.72 && nx >= 0.28 && nx <= 0.72) {
              cheekTotal++;
              cheekWarmCrSum += cr - cb;
            }
          } else if ((b > r + 14 || g > r + 10) && delta > 22 && luma > 38) {
            centerBlueGreen++;
          }
        }
      }
    }

    if (validAlphaCount < totalPixels * 0.4) {
      return { valid: false, reasonKey: "reasonBlank" };
    }

    const nearBlackRatio = nearBlack / validAlphaCount;
    const nearWhiteRatio = nearWhite / validAlphaCount;
    const meanLuma = lumaSum / validAlphaCount;
    const globalLumaStd = Math.sqrt(Math.max(0, lumaSqSum / validAlphaCount - meanLuma * meanLuma));

    if (nearBlackRatio > 0.85) return { valid: false, reasonKey: "reasonDark" };
    if (nearWhiteRatio > 0.88) return { valid: false, reasonKey: "reasonBright" };
    if (globalLumaStd < 7.5) return { valid: false, reasonKey: "reasonBlank" };

    // 1. Try MediaPipe CDN FaceDetector
    let detectedNormBox = null;
    let detectorMethod = "center-cluster";
    try {
      const mp = await ensureMediaPipeDetector();
      if (mp) {
        const res = mp.detect(sourceCanvas);
        if (res && Array.isArray(res.detections) && res.detections.length > 0) {
          const box = res.detections[0].boundingBox;
          if (box && box.width > 12 && box.height > 12) {
            detectedNormBox = {
              x: Math.max(0, box.originX / sourceCanvas.width),
              y: Math.max(0, box.originY / sourceCanvas.height),
              w: Math.min(1, box.width / sourceCanvas.width),
              h: Math.min(1, box.height / sourceCanvas.height)
            };
            detectorMethod = "mediapipe";
          }
        }
      }
    } catch {
      // Fall back cleanly
    }

    // 2. Try native browser FaceDetector API if MediaPipe didn't lock
    if (!detectedNormBox && "FaceDetector" in window) {
      try {
        const fd = new window.FaceDetector({ fastMode: true, maxDetectedFaces: 3 });
        const faces = await fd.detect(sourceCanvas);
        if (Array.isArray(faces) && faces.length > 0) {
          const bb = faces[0].boundingBox;
          detectedNormBox = {
            x: Math.max(0, bb.x / sourceCanvas.width),
            y: Math.max(0, bb.y / sourceCanvas.height),
            w: Math.min(1, bb.width / sourceCanvas.width),
            h: Math.min(1, bb.height / sourceCanvas.height)
          };
          detectorMethod = "native-facedetector";
        }
      } catch {
        // Ignore unsupported native API
      }
    }

    // 3. Center-Weighted Portrait Skin-Cluster Check
    const centerZoneSkinRatio = centerTotal > 0 ? centerSkin / centerTotal : 0;
    const centerBlueGreenRatio = centerTotal > 0 ? centerBlueGreen / centerTotal : 0;

    // Edge density inside central skin cluster
    for (let y = Math.max(1, cyMin); y < Math.min(h - 1, cyMax); y++) {
      for (let x = Math.max(1, cxMin); x < Math.min(w - 1, cxMax); x++) {
        const idx = y * w + x;
        if (!skinMask[idx]) continue;
        const gx = Math.abs(lumaMap[idx + 1] - lumaMap[idx - 1]);
        const gy = Math.abs(lumaMap[idx + w] - lumaMap[idx - w]);
        if (gx + gy > 36) skinEdgeHigh++;
      }
    }

    const skinMeanLuma = centerSkin > 0 ? skinLumaSum / centerSkin : 0;
    const clusterLumaStd =
      centerSkin > 0
        ? Math.sqrt(Math.max(0, skinLumaSqSum / centerSkin - skinMeanLuma * skinMeanLuma))
        : 0;
    const clusterEdgeDensity = centerSkin > 0 ? skinEdgeHigh / centerSkin : 1;

    // Verify if neither AI face detector found a face AND center skin cluster fails thresholds
    if (!detectedNormBox) {
      if (centerZoneSkinRatio < 0.08) {
        return {
          valid: false,
          reasonKey: centerBlueGreenRatio > 0.35 ? "reasonLandscape" : "reasonNoSkin"
        };
      }
      if (centerBlueGreenRatio > 0.62 && centerZoneSkinRatio < 0.14) {
        return { valid: false, reasonKey: "reasonLandscape" };
      }
      if (clusterLumaStd < 4.5) {
        return { valid: false, reasonKey: "reasonBlank" };
      }
      if (clusterEdgeDensity > 0.42) {
        return { valid: false, reasonKey: "reasonClutter" };
      }

      // Compute clean bounding box around detected central skin cluster
      const padX = w * 0.04;
      const padY = h * 0.05;
      const bx = Math.max(0.05, (skinMinX - padX) / w);
      const by = Math.max(0.05, (skinMinY - padY) / h);
      const bx2 = Math.min(0.95, (skinMaxX + padX) / w);
      const by2 = Math.min(0.95, (skinMaxY + padY) / h);
      detectedNormBox = {
        x: bx,
        y: by,
        w: Math.max(0.22, bx2 - bx),
        h: Math.max(0.26, by2 - by)
      };
    }

    // Derive personalized skin snapshot metrics from central skin pixels
    const shineRatio = tZoneTotal > 0 ? tZoneBright / tZoneTotal : 0.18;
    const warmthDiff = cheekTotal > 0 ? cheekWarmCrSum / cheekTotal : 22;

    let profileType = "balanced";
    if (shineRatio > 0.25) {
      profileType = "oily";
    } else if (warmthDiff > 32) {
      profileType = "sensitive";
    } else if (skinMeanLuma > 168 && shineRatio < 0.08 && clusterEdgeDensity > 0.08) {
      profileType = "dry";
    } else if (skinMeanLuma > 0 && skinMeanLuma < 105 && shineRatio < 0.08) {
      profileType = "dry";
    }

    const hydrationScore = Math.max(
      48,
      Math.min(
        90,
        Math.round(
          78 -
            (profileType === "dry" ? 18 : 0) -
            Math.max(0, warmthDiff - 26) * 0.8 +
            (shineRatio > 0.1 && shineRatio < 0.24 ? 6 : 0)
        )
      )
    );
    const barrierScore = Math.max(
      55,
      Math.min(93, Math.round(85 - (profileType === "sensitive" ? 20 : 0) - (profileType === "dry" ? 10 : 0)))
    );
    const barrierKey = barrierScore >= 76 ? "strong" : barrierScore >= 64 ? "moderate" : "stressed";

    // Estimate Fitzpatrick Phototype (I-VI) from central skin luminance
    let detectedFitzType = "III";
    if (skinMeanLuma >= 188) detectedFitzType = "I";
    else if (skinMeanLuma >= 162) detectedFitzType = "II";
    else if (skinMeanLuma >= 135) detectedFitzType = "III";
    else if (skinMeanLuma >= 105) detectedFitzType = "IV";
    else if (skinMeanLuma >= 72) detectedFitzType = "V";
    else detectedFitzType = "VI";

    return {
      valid: true,
      detectorMethod,
      faceBox: detectedNormBox,
      metrics: {
        profileType,
        hydrationScore,
        barrierScore,
        barrierKey,
        detectedFitzType
      }
    };
  }

  function renderScanResult(metrics) {
    state.lastScanValid = true;
    state.lastScanMetrics = metrics;

    if (state.fitzAutoDetect && metrics.detectedFitzType) {
      state.fitzType = metrics.detectedFitzType;
      renderFitzpatrickSelector();
    }

    const fitz = FITZPATRICK_DATA.find((f) => f.id === state.fitzType) || FITZPATRICK_DATA[2];
    const lang = state.lang;

    els.invalidImageAlert.classList.add("hidden");
    els.resultsIdleCard.classList.add("hidden");
    els.scanResultCard.classList.remove("hidden");

    // Pillar 1: Skin & Melanin Profile
    els.resSkinType.textContent = t(`scan.types.${metrics.profileType}`);
    els.resHydrationScore.textContent = `${metrics.hydrationScore} / 100`;
    els.resBarrierHealth.textContent = `${t(`scan.barriers.${metrics.barrierKey}`)} (${metrics.barrierScore}%)`;

    requestAnimationFrame(() => {
      els.resHydrationBar.style.width = `${metrics.hydrationScore}%`;
      els.resBarrierBar.style.width = `${metrics.barrierScore}%`;
    });

    els.resMelaninBox.innerHTML = `
      <strong>${fitz.label[lang]} (${fitz.name[lang]}):</strong> ${fitz.uvAlert[lang]}<br/>
      <span><strong>${t("fitz.pihLabel")}:</strong> ${fitz.pihRisk[lang]} • <strong>${t("fitz.textureLabel")}:</strong> ${fitz.textureRec[lang]}</span>
    `;

    els.resPlainSummary.textContent = `${t(`scan.summaries.${metrics.profileType}`)} ${fitz.advice[lang]}`;

    // Pillar 2: Complete Morning (AM) & Night (PM) 4-Step CeraVe Routine
    const isRichFitz = state.fitzType === "V" || state.fitzType === "VI";
    const isSensitiveFitz = state.fitzType === "I" || state.fitzType === "II";

    const cleanserAm =
      metrics.profileType === "oily" && !isRichFitz
        ? "CeraVe Foaming Cleanser (30s gentle wash)"
        : isRichFitz || metrics.profileType === "dry" || metrics.profileType === "sensitive"
        ? "CeraVe Hydrating Cleanser (non-stripping cream wash)"
        : "CeraVe Hydrating Cream-to-Foam Cleanser";

    const serumAm =
      state.fitzType === "IV" || state.fitzType === "V" || state.fitzType === "VI"
        ? "CeraVe Skin Renewing Vitamin C / Niacinamide (even tone)"
        : "CeraVe Hydrating Hyaluronic Acid Serum (damp skin)";

    const moisturizerAm =
      metrics.profileType === "oily" && !isRichFitz
        ? "CeraVe Oil Control Moisturising Gel-Cream (pea-sized)"
        : isRichFitz || isSensitiveFitz || metrics.profileType === "dry"
        ? "CeraVe Moisturising Cream (3 Essential Ceramides on damp skin)"
        : "CeraVe Daily Moisturising Lotion (pea-sized)";

    const spfAm =
      state.fitzType === "IV" || state.fitzType === "V" || state.fitzType === "VI"
        ? "CeraVe AM Facial Moisturising Lotion SPF 50 (invisible zero-white-cast blend, 2-finger rule)"
        : "CeraVe AM Facial Moisturising Lotion SPF 50 (maximum UV shield, 2-finger rule)";

    const serumPm =
      metrics.profileType === "oily"
        ? "CeraVe Blemish Control Gel (thin layer on pores)"
        : metrics.profileType === "sensitive" || isSensitiveFitz
        ? "Hydrating Hyaluronic Serum (extra calm hydration)"
        : "CeraVe Resurfacing Retinol Serum (3 nights/wk for marks)";

    const moisturizerPm =
      isRichFitz || metrics.profileType === "dry"
        ? "CeraVe Moisturising Cream (deep lipid lock overnight)"
        : "CeraVe PM Facial Moisturising Lotion (Niacinamide + 3 Ceramides)";

    els.resAmPmRoutineGrid.innerHTML = `
      <div class="scan-ampm-col">
        <h5 class="text-cyan">${t("scan.amBoxTitle")}</h5>
        <ul class="scan-ampm-steps">
          <li><strong>Step 1 (Cleanser):</strong> ${cleanserAm}</li>
          <li><strong>Step 2 (Serum):</strong> ${serumAm}</li>
          <li><strong>Step 3 (Moisturizer):</strong> ${moisturizerAm}</li>
          <li><strong>Step 4 (SPF 50):</strong> ${spfAm}</li>
        </ul>
      </div>
      <div class="scan-ampm-col">
        <h5 class="text-emerald">${t("scan.pmBoxTitle")}</h5>
        <ul class="scan-ampm-steps">
          <li><strong>Step 1 (Cleanser):</strong> ${cleanserAm}</li>
          <li><strong>Step 2 (Serum):</strong> ${serumPm}</li>
          <li><strong>Step 3 (Moisturizer):</strong> ${moisturizerPm}</li>
          <li><strong>Step 4 (Overnight):</strong> Clean pillowcase & 8h barrier rest</li>
        </ul>
      </div>
    `;

    // Pillar 3: Personalized "What to Eat & Avoid" Diet Card
    const diet = SCAN_DIET_MAP[metrics.profileType] || SCAN_DIET_MAP.balanced;
    const eatItems = diet.eat[lang] || diet.eat.en;
    const avoidItems = diet.avoid[lang] || diet.avoid.en;
    els.resEatList.innerHTML = eatItems.map((line) => `<li>• ${line}</li>`).join("");
    els.resAvoidList.innerHTML = avoidItems.map((line) => `<li>• ${line}</li>`).join("");

    // Pillar 4: Matched 5-Minute Face Yoga Routine
    const matchedIds = MATCHED_YOGA_BY_SKIN[metrics.profileType] || MATCHED_YOGA_BY_SKIN.balanced;
    const matchedPoses = matchedIds
      .map((id) => FACE_YOGA_POSES.find((p) => p.id === id))
      .filter(Boolean);

    els.resMatchedYogaList.innerHTML = matchedPoses
      .map(
        (pose) => `
        <div class="scan-yoga-item">
          <div>
            <strong>${pose.title[lang] || pose.title.en}</strong>
            <span>${pose.durationLabel[lang] || pose.durationLabel.en} • ${pose.shortGoal[lang] || pose.shortGoal.en}</span>
          </div>
          <button type="button" class="btn-open-yoga" data-yoga-id="${pose.id}">${t("scan.openYogaBtn")}</button>
        </div>`
      )
      .join("");

    els.resMatchedYogaList.querySelectorAll(".btn-open-yoga").forEach((btn) => {
      btn.addEventListener("click", () => {
        const yId = btn.getAttribute("data-yoga-id");
        state.highlightedYogaId = yId;
        switchView("face-yoga");
        renderYogaGrid();
        setTimeout(() => {
          const targetCard = document.getElementById(`yoga-card-${yId}`);
          if (targetCard) targetCard.scrollIntoView({ behavior: "smooth", block: "center" });
        }, 180);
      });
    });

    applyPillarTabFilter();
  }

  function applyPillarTabFilter() {
    document.querySelectorAll(".pillar-tab").forEach((tab) => {
      tab.classList.toggle("active", tab.getAttribute("data-pillar") === state.activePillar);
    });
    document.querySelectorAll(".report-pillar").forEach((panel) => {
      const pid = panel.getAttribute("data-pillar-panel");
      const show = state.activePillar === "all" || state.activePillar === pid;
      panel.classList.toggle("hidden", !show);
    });
  }

  function initScanPillarTabs() {
    if (!els.scanPillarTabs) return;
    els.scanPillarTabs.querySelectorAll(".pillar-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        state.activePillar = tab.getAttribute("data-pillar");
        applyPillarTabFilter();
      });
    });
  }

  function renderFitzpatrickSelector() {
    if (!els.fitzSwatchesGrid) return;
    const lang = state.lang;
    const active = FITZPATRICK_DATA.find((f) => f.id === state.fitzType) || FITZPATRICK_DATA[2];

    els.btnFitzAutoDetect.classList.toggle("active", state.fitzAutoDetect);
    els.btnFitzAutoDetect.setAttribute("aria-pressed", String(state.fitzAutoDetect));

    els.fitzSwatchesGrid.innerHTML = FITZPATRICK_DATA.map((f) => {
      const isSelected = f.id === state.fitzType;
      return `
        <button
          type="button"
          class="fitz-swatch-btn ${isSelected ? "active" : ""}"
          data-fitz="${f.id}"
          role="radio"
          aria-checked="${isSelected}"
        >
          <span class="fitz-swatch-circle" style="background:${f.swatch};"></span>
          <span class="fitz-swatch-code">${f.label[lang]}</span>
          <span class="fitz-swatch-sub">${f.name[lang]}</span>
        </button>`;
    }).join("");

    els.fitzActiveBanner.innerHTML = `
      <div>
        <strong>${active.label[lang]} (${active.name[lang]})</strong> — ${active.behavior[lang]}. ${active.advice[lang]}
      </div>
      <div class="fitz-banner-pills">
        <span class="fitz-info-chip text-cyan">${t("fitz.uvLabel")}: ${active.uvAlert[lang]}</span>
        <span class="fitz-info-chip text-emerald">${active.textureRec[lang]}</span>
      </div>
    `;

    els.fitzSwatchesGrid.querySelectorAll(".fitz-swatch-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.fitzType = btn.getAttribute("data-fitz");
        state.fitzAutoDetect = false;
        renderFitzpatrickSelector();
        if (state.lastScanValid && state.lastScanMetrics) {
          renderScanResult(state.lastScanMetrics);
        }
      });
    });
  }

  function initFitzpatrickSelector() {
    if (!els.btnFitzAutoDetect) return;
    els.btnFitzAutoDetect.addEventListener("click", () => {
      state.fitzAutoDetect = !state.fitzAutoDetect;
      if (state.fitzAutoDetect && state.lastScanMetrics?.detectedFitzType) {
        state.fitzType = state.lastScanMetrics.detectedFitzType;
      }
      renderFitzpatrickSelector();
      if (state.lastScanValid && state.lastScanMetrics) {
        renderScanResult(state.lastScanMetrics);
      }
    });
    renderFitzpatrickSelector();
  }

  async function processScannedCanvas(canvas) {
    resetScanVisuals();
    els.viewportPlaceholder.classList.add("hidden");
    els.previewCanvas.classList.remove("hidden");

    const validation = await validateAndAnalyzeFace(canvas);
    if (!validation.valid) {
      showInvalidFaceAlert(validation.reasonKey);
      return;
    }

    // Show glowing cyan targeting bounding box around detected face region
    renderFaceTargetBox(validation.faceBox, canvas.width, canvas.height);

    // Run laser-grid scan animation
    els.laserScanOverlay.classList.remove("hidden");
    els.laserStatusText.textContent = t("scan.laserStep1");
    await new Promise((r) => setTimeout(r, 550));
    els.laserStatusText.textContent = t("scan.laserStep2");
    await new Promise((r) => setTimeout(r, 550));
    els.laserStatusText.textContent = t("scan.laserStep3");
    await new Promise((r) => setTimeout(r, 450));

    els.laserScanOverlay.classList.add("hidden");
    renderScanResult(validation.metrics);
    if (state.lastFaceBox && state.lastFaceSrcDims) {
      renderFaceTargetBox(state.lastFaceBox, state.lastFaceSrcDims.w, state.lastFaceSrcDims.h);
    }
  }

  function drawImageToPreview(img) {
    const canvas = els.previewCanvas;
    const maxW = 640;
    const scale = Math.min(1, maxW / img.width);
    canvas.width = Math.round(img.width * scale);
    canvas.height = Math.round(img.height * scale);
    const ctx = canvas.getContext("2d");
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas;
  }

  function drawProceduralSampleFace() {
    const canvas = els.previewCanvas;
    canvas.width = 480;
    canvas.height = 360;
    const ctx = canvas.getContext("2d");

    const bg = ctx.createRadialGradient(240, 175, 40, 240, 180, 270);
    bg.addColorStop(0, "#242830");
    bg.addColorStop(1, "#0d0f14");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 480, 360);

    ctx.fillStyle = "#1d222b";
    ctx.beginPath();
    ctx.ellipse(240, 365, 138, 72, 0, Math.PI, 0);
    ctx.fill();

    const neckGrad = ctx.createLinearGradient(200, 248, 280, 330);
    neckGrad.addColorStop(0, "#c28466");
    neckGrad.addColorStop(1, "#a76c50");
    ctx.fillStyle = neckGrad;
    ctx.beginPath();
    ctx.ellipse(240, 290, 38, 52, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#1b1412";
    ctx.beginPath();
    ctx.ellipse(240, 146, 108, 128, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ca8d6f";
    ctx.beginPath();
    ctx.ellipse(142, 176, 14, 26, -0.1, 0, Math.PI * 2);
    ctx.ellipse(338, 176, 14, 26, 0.1, 0, Math.PI * 2);
    ctx.fill();

    const faceGrad = ctx.createRadialGradient(232, 152, 18, 240, 175, 128);
    faceGrad.addColorStop(0, "#eab599");
    faceGrad.addColorStop(0.58, "#d99a7b");
    faceGrad.addColorStop(1, "#b87659");
    ctx.fillStyle = faceGrad;
    ctx.beginPath();
    ctx.ellipse(240, 172, 95, 118, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#1b1412";
    ctx.beginPath();
    ctx.ellipse(240, 82, 88, 40, 0, Math.PI, 0);
    ctx.fill();

    ctx.strokeStyle = "#2b1d17";
    ctx.lineWidth = 4.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(182, 142);
    ctx.quadraticCurveTo(202, 134, 222, 141);
    ctx.moveTo(258, 141);
    ctx.quadraticCurveTo(278, 134, 298, 142);
    ctx.stroke();

    [203, 277].forEach((ex) => {
      ctx.fillStyle = "#f4f1ee";
      ctx.beginPath();
      ctx.ellipse(ex, 160, 14, 8, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#3f291e";
      ctx.beginPath();
      ctx.arc(ex, 160, 6.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#0e0a09";
      ctx.beginPath();
      ctx.arc(ex, 160, 2.8, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(ex + 2, 158, 1.4, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.strokeStyle = "rgba(135, 76, 52, 0.45)";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(240, 156);
    ctx.lineTo(237, 196);
    ctx.quadraticCurveTo(240, 203, 246, 199);
    ctx.stroke();

    ctx.fillStyle = "#b5655b";
    ctx.beginPath();
    ctx.moveTo(217, 226);
    ctx.quadraticCurveTo(240, 220, 263, 226);
    ctx.quadraticCurveTo(240, 242, 217, 226);
    ctx.fill();

    return canvas;
  }

  function handleUploadedFile(file) {
    if (!file || !file.type.startsWith("image/")) {
      showInvalidFaceAlert("reasonNoSkin");
      return;
    }
    stopWebcamStream();

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = drawImageToPreview(img);
        processScannedCanvas(canvas);
      };
      img.onerror = () => showInvalidFaceAlert("reasonNoSkin");
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  function initFaceScanner() {
    els.btnStartCamera.addEventListener("click", async () => {
      resetScanVisuals();
      stopWebcamStream();

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        els.resultsIdleCard.classList.add("hidden");
        els.invalidAlertReason.textContent = t("scan.camError");
        els.invalidImageAlert.classList.remove("hidden");
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } },
          audio: false
        });
        state.cameraStream = stream;
        els.webcamVideo.srcObject = stream;
        els.viewportPlaceholder.classList.add("hidden");
        els.previewCanvas.classList.add("hidden");
        els.webcamVideo.classList.remove("hidden");
        els.cameraActionGroup.classList.remove("hidden");
      } catch {
        els.resultsIdleCard.classList.add("hidden");
        els.invalidAlertReason.textContent = t("scan.camError");
        els.invalidImageAlert.classList.remove("hidden");
      }
    });

    els.btnCaptureScan.addEventListener("click", () => {
      if (!state.cameraStream) return;
      const vw = els.webcamVideo.videoWidth || 480;
      const vh = els.webcamVideo.videoHeight || 360;
      els.previewCanvas.width = vw;
      els.previewCanvas.height = vh;
      const ctx = els.previewCanvas.getContext("2d");
      ctx.drawImage(els.webcamVideo, 0, 0, vw, vh);
      stopWebcamStream();
      processScannedCanvas(els.previewCanvas);
    });

    els.btnStopCamera.addEventListener("click", () => {
      stopWebcamStream();
      els.previewCanvas.classList.add("hidden");
      els.viewportPlaceholder.classList.remove("hidden");
      resetScanVisuals();
    });

    els.skinFileInput.addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (file) handleUploadedFile(file);
      e.target.value = "";
    });

    els.scannerViewport.addEventListener("dragover", (e) => {
      e.preventDefault();
      els.scannerViewport.classList.add("drag-over");
    });
    els.scannerViewport.addEventListener("dragleave", () => {
      els.scannerViewport.classList.remove("drag-over");
    });
    els.scannerViewport.addEventListener("drop", (e) => {
      e.preventDefault();
      els.scannerViewport.classList.remove("drag-over");
      const file = e.dataTransfer?.files?.[0];
      if (file) handleUploadedFile(file);
    });

    els.btnTrySampleFace.addEventListener("click", () => {
      stopWebcamStream();
      const canvas = drawProceduralSampleFace();
      processScannedCanvas(canvas);
    });

    els.btnResetScan.addEventListener("click", () => {
      stopWebcamStream();
      els.previewCanvas.classList.add("hidden");
      els.viewportPlaceholder.classList.remove("hidden");
      resetScanVisuals();
    });

    els.btnSyncToDailyRoutine.addEventListener("click", () => {
      if (state.lastScanMetrics) {
        state.routineGoal = state.lastScanMetrics.profileType;
        state.completedSteps.clear();
        syncGoalChipsUI();
        renderDailyRoutine();
      }
      switchView("skin-issues");
      setTimeout(() => {
        const tracker = document.getElementById("routineSectionCard");
        if (tracker) tracker.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 150);
    });

    window.addEventListener("resize", () => {
      if (state.lastFaceBox && state.lastFaceSrcDims && state.activeView === "face-scan") {
        renderFaceTargetBox(state.lastFaceBox, state.lastFaceSrcDims.w, state.lastFaceSrcDims.h);
      }
    });
  }

  /* ------------------------------------------------------------------------
     16. SKIN ISSUES & INTEGRATED DAILY ROUTINE TRACKER
     ------------------------------------------------------------------------ */
  function renderIssuesGrid() {
    const filtered = SKIN_ISSUES.filter(
      (item) => state.activeFilter === "all" || item.category === state.activeFilter
    );

    if (!filtered.some((item) => item.id === state.activeIssueId) && filtered.length > 0) {
      state.activeIssueId = filtered[0].id;
    }

    els.issuesGrid.innerHTML = filtered
      .map((issue) => {
        const isActive = issue.id === state.activeIssueId;
        return `
          <button
            type="button"
            class="issue-card glass-card spotlight-card ${isActive ? "active" : ""}"
            data-issue-id="${issue.id}"
            aria-pressed="${isActive}"
          >
            <span class="issue-icon-box">${issue.icon}</span>
            <h3 class="issue-card-title">${issue.title[state.lang] || issue.title.en}</h3>
            <span class="issue-card-tap">${t("issues.tapHint")}</span>
          </button>`;
      })
      .join("");

    els.issuesGrid.querySelectorAll(".issue-card").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeIssueId = btn.getAttribute("data-issue-id");
        renderIssuesGrid();
        renderSolutionBreakdown();
      });
    });
  }

  function renderSolutionBreakdown() {
    const issue = SKIN_ISSUES.find((i) => i.id === state.activeIssueId) || SKIN_ISSUES[0];
    const lang = state.lang;
    const am = issue.amSteps[lang] || issue.amSteps.en;
    const pm = issue.pmSteps[lang] || issue.pmSteps.en;

    els.solutionBreakdown.innerHTML = `
      <div class="solution-header">
        <div class="solution-title-group">
          <h3>${issue.title[lang] || issue.title.en}</h3>
          <p class="solution-why">
            <strong>${t("issues.whyLabel")}</strong>
            <span>${issue.why[lang] || issue.why.en}</span>
          </p>
        </div>
        <button type="button" class="btn-mini-glass" id="btnApplyIssueRoutine">
          <span>${t("issues.applyBtn")}</span>
        </button>
      </div>

      <h4 style="margin-bottom:12px; font-size:0.84rem; text-transform:uppercase; letter-spacing:0.06em; color:var(--text-secondary);">
        ${t("issues.productsHeading")}
      </h4>
      <div class="products-needed-row">
        ${issue.products
          .map(
            (prod) => `
          <div class="product-pill-card">
            <span class="product-pill-role">${prod.role[lang] || prod.role.en}</span>
            <strong class="product-pill-name">${prod.name}</strong>
            <span class="product-pill-note">${prod.note[lang] || prod.note.en}</span>
          </div>`
          )
          .join("")}
      </div>

      <div class="steps-columns">
        <div class="step-column-box">
          <h4 class="step-col-title text-cyan">☀ ${t("issues.morningTitle")}</h4>
          <div class="step-list">
            ${am
              .map(
                ([title, desc], idx) => `
              <div class="step-row">
                <span class="step-num-badge">${idx + 1}</span>
                <div class="step-row-copy">
                  <strong>${t("issues.stepPrefix")} ${idx + 1}: ${title}</strong>
                  <span>${desc}</span>
                </div>
              </div>`
              )
              .join("")}
          </div>
        </div>

        <div class="step-column-box">
          <h4 class="step-col-title text-emerald">☾ ${t("issues.nightTitle")}</h4>
          <div class="step-list">
            ${pm
              .map(
                ([title, desc], idx) => `
              <div class="step-row">
                <span class="step-num-badge">${idx + 1}</span>
                <div class="step-row-copy">
                  <strong>${t("issues.stepPrefix")} ${idx + 1}: ${title}</strong>
                  <span>${desc}</span>
                </div>
              </div>`
              )
              .join("")}
          </div>
        </div>
      </div>
    `;

    const applyBtn = document.getElementById("btnApplyIssueRoutine");
    if (applyBtn) {
      applyBtn.addEventListener("click", () => {
        state.routineGoal = issue.routineGoal;
        state.completedSteps.clear();
        syncGoalChipsUI();
        renderDailyRoutine();
        document.getElementById("routineSectionCard")?.scrollIntoView({ behavior: "smooth" });
      });
    }
  }

  function syncGoalChipsUI() {
    els.focusChips.forEach((chip) => {
      chip.classList.toggle("active", chip.getAttribute("data-goal") === state.routineGoal);
    });
  }

  function renderDailyRoutine() {
    const plan = ROUTINE_PLANS[state.routineGoal] || ROUTINE_PLANS.balanced;
    const steps = plan[state.routineTime] || plan.am;
    const lang = state.lang;

    let doneCount = 0;
    els.routineStepsGrid.innerHTML = steps
      .map((step, idx) => {
        const key = `${state.routineGoal}-${state.routineTime}-${idx}`;
        const isDone = state.completedSteps.has(key);
        if (isDone) doneCount++;
        return `
          <div class="routine-step-card ${isDone ? "completed" : ""}" data-step-key="${key}" role="checkbox" aria-checked="${isDone}" tabindex="0">
            <div class="routine-card-top">
              <span class="routine-step-tag">${step.tag}</span>
              <span class="routine-check-box" aria-hidden="true">
                <svg class="icon-xs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>
              </span>
            </div>
            <h4>${step.title[lang] || step.title.en}</h4>
            <p class="routine-product-line">${step.product}</p>
            <p class="routine-tip-line">${step.tip[lang] || step.tip.en}</p>
            <span class="routine-amount-pill">${step.amount[lang] || step.amount.en}</span>
          </div>`;
      })
      .join("");

    els.routineStepsGrid.querySelectorAll(".routine-step-card").forEach((card) => {
      const toggle = () => {
        const key = card.getAttribute("data-step-key");
        if (state.completedSteps.has(key)) state.completedSteps.delete(key);
        else state.completedSteps.add(key);
        renderDailyRoutine();
      };
      card.addEventListener("click", toggle);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          toggle();
        }
      });
    });

    els.routineProgressFill.style.width = `${Math.round((doneCount / 3) * 100)}%`;
    els.routineProgressLabel.textContent =
      doneCount === 3
        ? t("routine.progressAllDone")
        : t("routine.progressHint").replace("{done}", String(doneCount));
  }

  function initIssuesAndRoutine() {
    els.filterPills.forEach((pill) => {
      pill.addEventListener("click", () => {
        state.activeFilter = pill.getAttribute("data-filter");
        els.filterPills.forEach((p) => p.classList.toggle("active", p === pill));
        renderIssuesGrid();
        renderSolutionBreakdown();
      });
    });

    els.focusChips.forEach((chip) => {
      chip.addEventListener("click", () => {
        state.routineGoal = chip.getAttribute("data-goal");
        syncGoalChipsUI();
        renderDailyRoutine();
      });
    });

    [els.btnRoutineAm, els.btnRoutinePm].forEach((tab) => {
      tab.addEventListener("click", () => {
        state.routineTime = tab.getAttribute("data-time");
        els.btnRoutineAm.classList.toggle("active", state.routineTime === "am");
        els.btnRoutinePm.classList.toggle("active", state.routineTime === "pm");
        els.btnRoutineAm.setAttribute("aria-selected", String(state.routineTime === "am"));
        els.btnRoutinePm.setAttribute("aria-selected", String(state.routineTime === "pm"));
        renderDailyRoutine();
      });
    });

    renderIssuesGrid();
    renderSolutionBreakdown();
    renderDailyRoutine();
  }

  /* ------------------------------------------------------------------------
     17. VITAMINS & SERUMS VIEW
     ------------------------------------------------------------------------ */
  function renderVitaminsGrid() {
    const lang = state.lang;
    els.vitaminsGrid.innerHTML = VITAMINS_DATA.map(
      (v) => `
      <article class="vitamin-card glass-card spotlight-card">
        <div class="vit-top-row">
          <span class="vit-role">${v.role[lang] || v.role.en}</span>
          <span class="vit-time-pill">${v.time[lang] || v.time.en}</span>
        </div>
        <h3>${v.name[lang] || v.name.en}</h3>
        <p>${v.desc[lang] || v.desc.en}</p>
        <div class="vit-cerave-match"><strong>CeraVe:</strong> ${v.match}</div>
      </article>`
    ).join("");
  }

  function renderPairingResult() {
    const res = evaluateSerumPairing(els.serumSelectA.value, els.serumSelectB.value);
    els.pairingResultBox.innerHTML = `
      <span class="pairing-status ${res.colorClass}">${res.status}</span>
      <p style="font-size:0.94rem; color:var(--text-primary);">${res.msg}</p>
    `;
  }

  function initVitaminsView() {
    els.serumSelectA.addEventListener("change", renderPairingResult);
    els.serumSelectB.addEventListener("change", renderPairingResult);
    renderVitaminsGrid();
    renderPairingResult();
  }

  /* ------------------------------------------------------------------------
     18. SKIN DIET & FOODS VIEW
     ------------------------------------------------------------------------ */
  function renderDietSection() {
    const lang = state.lang;
    const goal = state.dietGoal;

    const filterFn = (item) => goal === "all" || item.goals.includes(goal);

    els.dietEatGrid.innerHTML = DIET_FOODS.eat
      .filter(filterFn)
      .map(
        (item) => `
        <div class="diet-item-card">
          <strong class="text-emerald">✓ ${item.title[lang] || item.title.en}</strong>
          <span>${item.desc[lang] || item.desc.en}</span>
        </div>`
      )
      .join("");

    els.dietAvoidGrid.innerHTML = DIET_FOODS.avoid
      .filter(filterFn)
      .map(
        (item) => `
        <div class="diet-item-card">
          <strong class="text-red">✕ ${item.title[lang] || item.title.en}</strong>
          <span>${item.desc[lang] || item.desc.en}</span>
        </div>`
      )
      .join("");

    // Render 8 water glass buttons
    els.waterGlassesRow.innerHTML = Array.from({ length: 8 }, (_, idx) => {
      const filled = idx < state.waterGlasses;
      return `<button type="button" class="water-btn ${filled ? "filled" : ""}" data-glass="${idx + 1}" aria-label="Water glass ${idx + 1}">${idx + 1}</button>`;
    }).join("");

    els.waterGlassesRow.querySelectorAll(".water-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const count = Number(btn.getAttribute("data-glass"));
        state.waterGlasses = state.waterGlasses === count ? count - 1 : count;
        renderDietSection();
      });
    });

    els.waterCountLabel.textContent = `${state.waterGlasses} / 8 ${t("diet.glassesUnit")}`;
  }

  function initDietView() {
    els.dietFilterPills.forEach((pill) => {
      pill.addEventListener("click", () => {
        state.dietGoal = pill.getAttribute("data-diet-goal");
        els.dietFilterPills.forEach((p) => p.classList.toggle("active", p === pill));
        renderDietSection();
      });
    });
    renderDietSection();
  }

  /* ------------------------------------------------------------------------
     18B. FACE YOGA & SKIN EXERCISES VIEW + 60-SECOND GUIDED PRACTICE TIMER
     ------------------------------------------------------------------------ */
  function stopActiveYogaTimer() {
    if (state.activeYogaTimer?.intervalId) {
      clearInterval(state.activeYogaTimer.intervalId);
    }
    state.activeYogaTimer = null;
  }

  function updateYogaTimerCardUI(poseId) {
    const pose = FACE_YOGA_POSES.find((p) => p.id === poseId);
    if (!pose) return;

    const lang = state.lang;
    const timerState = state.activeYogaTimer;
    const isThisActive = timerState && timerState.id === poseId;
    const rem = isThisActive ? timerState.remaining : 60;
    const isRunning = isThisActive && timerState.running;

    const secEl = document.getElementById(`yoga-sec-${poseId}`);
    const ringEl = document.getElementById(`yoga-ring-${poseId}`);
    const cueEl = document.getElementById(`yoga-cue-${poseId}`);
    const subEl = document.getElementById(`yoga-sub-${poseId}`);
    const btnEl = document.getElementById(`yoga-btn-${poseId}`);
    if (!secEl || !ringEl || !cueEl || !subEl || !btnEl) return;

    const circumference = 138.23;
    const offset = circumference * (1 - rem / 60);
    secEl.textContent = `${rem}s`;
    ringEl.style.strokeDashoffset = `${offset.toFixed(2)}`;

    const cues = pose.cues[lang] || pose.cues.en;
    if (rem === 0) {
      cueEl.textContent = t("yoga.doneCue");
      subEl.textContent = pose.durationLabel[lang] || pose.durationLabel.en;
      btnEl.textContent = t("yoga.startBtn");
      btnEl.classList.remove("running");
    } else if (isThisActive) {
      const cueIdx = rem > 40 ? 0 : rem > 20 ? 1 : 2;
      cueEl.textContent = cues[cueIdx];
      subEl.textContent = pose.durationLabel[lang] || pose.durationLabel.en;
      btnEl.textContent = isRunning ? t("yoga.pauseBtn") : t("yoga.resumeBtn");
      btnEl.classList.toggle("running", isRunning);
    } else {
      cueEl.textContent = t("yoga.readyCue");
      subEl.textContent = t("yoga.readySub");
      btnEl.textContent = t("yoga.startBtn");
      btnEl.classList.remove("running");
    }
  }

  function toggleYogaTimer(poseId) {
    if (state.activeYogaTimer && state.activeYogaTimer.id === poseId) {
      if (state.activeYogaTimer.running) {
        clearInterval(state.activeYogaTimer.intervalId);
        state.activeYogaTimer.running = false;
        updateYogaTimerCardUI(poseId);
        return;
      }
      if (state.activeYogaTimer.remaining === 0) {
        state.activeYogaTimer.remaining = 60;
      }
    } else {
      const prevId = state.activeYogaTimer?.id;
      stopActiveYogaTimer();
      if (prevId) updateYogaTimerCardUI(prevId);
      state.activeYogaTimer = { id: poseId, remaining: 60, running: false, intervalId: null };
    }

    state.activeYogaTimer.running = true;
    state.activeYogaTimer.intervalId = setInterval(() => {
      if (!state.activeYogaTimer) return;
      state.activeYogaTimer.remaining = Math.max(0, state.activeYogaTimer.remaining - 1);
      updateYogaTimerCardUI(poseId);
      if (state.activeYogaTimer.remaining === 0) {
        clearInterval(state.activeYogaTimer.intervalId);
        state.activeYogaTimer.running = false;
        updateYogaTimerCardUI(poseId);
      }
    }, 1000);

    updateYogaTimerCardUI(poseId);
  }

  function renderYogaGrid() {
    if (!els.yogaGrid) return;
    const lang = state.lang;

    els.yogaGrid.innerHTML = FACE_YOGA_POSES.map((pose) => {
      const steps = pose.steps[lang] || pose.steps.en;
      const benefits = pose.benefits[lang] || pose.benefits.en;
      const isHighlighted = state.highlightedYogaId === pose.id;

      return `
        <article class="yoga-card glass-card spotlight-card ${isHighlighted ? "highlighted" : ""}" id="yoga-card-${pose.id}">
          <div class="yoga-card-head">
            <div class="yoga-svg-stage" aria-hidden="true">${pose.svg}</div>
            <div>
              <span class="yoga-duration-pill">${pose.durationLabel[lang] || pose.durationLabel.en}</span>
              <h3>${pose.title[lang] || pose.title.en}</h3>
              <p class="yoga-short-goal">${pose.shortGoal[lang] || pose.shortGoal.en}</p>
            </div>
          </div>

          <div class="yoga-posture-box">
            <strong>${t("yoga.postureLabel")}</strong> ${pose.postureSetup[lang] || pose.postureSetup.en}
          </div>

          <div class="yoga-steps-list">
            <strong>${t("yoga.stepsLabel")}</strong>
            ${steps.map((s) => `<span>${s}</span>`).join("")}
          </div>

          <div class="yoga-benefits-row">
            ${benefits.map((b) => `<span class="yoga-benefit-chip">✓ ${b}</span>`).join("")}
          </div>

          <div class="yoga-timer-panel">
            <div class="yoga-timer-left">
              <div class="timer-ring-wrap">
                <svg class="timer-ring-svg" viewBox="0 0 52 52">
                  <circle class="timer-ring-bg" cx="26" cy="26" r="22"></circle>
                  <circle class="timer-ring-progress" id="yoga-ring-${pose.id}" cx="26" cy="26" r="22"></circle>
                </svg>
                <span class="timer-seconds-text" id="yoga-sec-${pose.id}">60s</span>
              </div>
              <div class="timer-cue-wrap">
                <span class="timer-cue-label" id="yoga-cue-${pose.id}">${t("yoga.readyCue")}</span>
                <p class="timer-cue-sub" id="yoga-sub-${pose.id}">${t("yoga.readySub")}</p>
              </div>
            </div>
            <button type="button" class="btn-yoga-timer" id="yoga-btn-${pose.id}" data-yoga-timer="${pose.id}">
              ${t("yoga.startBtn")}
            </button>
          </div>
        </article>`;
    }).join("");

    els.yogaGrid.querySelectorAll("[data-yoga-timer]").forEach((btn) => {
      btn.addEventListener("click", () => toggleYogaTimer(btn.getAttribute("data-yoga-timer")));
    });

    FACE_YOGA_POSES.forEach((p) => updateYogaTimerCardUI(p.id));
  }

  function initFaceYogaView() {
    renderYogaGrid();
  }

  /* ------------------------------------------------------------------------
     19. FLOATING PHANTOM AI AGENT WITH STRICT GUARDRAIL
     ------------------------------------------------------------------------ */
  function appendChatMessage(text, sender = "bot", isRefusal = false) {
    const div = document.createElement("div");
    div.className = `chat-msg ${sender}${isRefusal ? " refusal" : ""}`;
    div.textContent = text;
    els.novaMessages.appendChild(div);
    els.novaMessages.scrollTop = els.novaMessages.scrollHeight;
  }

  function generatePhantomReply(rawText) {
    const q = rawText.trim().toLowerCase();
    const lang = state.lang;

    const creatorPattern =
      /(who made|who created|who built|who developed|who owns|developer|creator|owner|vineet|techphantom|kisne banaya|kaun banaya|quién te creó|qui t'a créé)/i;
    if (creatorPattern.test(q)) {
      return { text: PHANTOM_REPLIES.creator[lang] || PHANTOM_REPLIES.creator.en, isRefusal: false };
    }

    const offTopicPattern =
      /\b(python|javascript|java|html|css|react|sql|code|coding|program|algorithm|bug|linux|server|math|calculus|algebra|equation|solve|calculate|integral|derivative|movie|film|netflix|song|music|lyrics|cricket|football|soccer|ipl|fifa|politics|election|president|minister|government|bitcoin|crypto|stock|recipe|cook|pizza|biryani|joke|poem|story|horoscope|homework|essay|capital of|who won)\b/i;
    const pureMathPattern = /^[\d\s+\-*/^=()=%.?]+$/;

    if (pureMathPattern.test(q) || offTopicPattern.test(q)) {
      return { text: t("chat.refusal"), isRefusal: true };
    }

    const greetingPattern =
      /^(hi|hello|hey|hii|namaste|pranam|hola|bonjour|salut|good morning|good evening|good afternoon|how are you|what's up|whats up)[!.?\s]*$/i;
    if (greetingPattern.test(q)) {
      return { text: PHANTOM_REPLIES.greeting[lang] || PHANTOM_REPLIES.greeting.en, isRefusal: false };
    }

    const casualPattern =
      /^(ok|okay|k|kk|thanks|thank you|thx|ty|cool|great|nice|awesome|got it|sure|yes|no|alright|fine|what happened|kya hua|ka bhail|dhanyawad|shukriya|gracias|merci)[!.?\s]*$/i;
    if (casualPattern.test(q)) {
      return { text: PHANTOM_REPLIES.casual[lang] || PHANTOM_REPLIES.casual.en, isRefusal: false };
    }

    const domainKeywords = [
      "skin", "face", "pimple", "pimples", "acne", "zit", "zits", "breakout", "blackhead", "whitehead",
      "oily", "oil", "greasy", "shine", "dry", "dryness", "flaky", "flaking", "tight", "peel", "peeling",
      "spot", "spots", "dark", "pigment", "pigmentation", "tan", "tanning", "sun", "sunscreen", "spf", "uv",
      "barrier", "red", "redness", "burn", "burning", "sting", "stinging", "itch", "itchy", "rash", "sensitive",
      "dandruff", "scalp", "hair", "shampoo", "conditioner", "cleanser", "facewash", "face wash", "wash",
      "moisturizer", "moisturiser", "cream", "lotion", "serum", "retinol", "salicylic", "niacinamide", "vitamin",
      "hyaluronic", "ceramide", "ceramides", "eop", "mve", "cerave", "routine", "morning", "night", "pore", "pores",
      "glow", "wrinkle", "eye", "lip", "body", "eczema", "dermatologist", "humidity", "hydrate", "hydration",
      "diet", "food", "foods", "eat", "avoid", "sugar", "dairy", "milk", "nuts", "walnut", "berries", "zinc", "omega", "water",
      "fitzpatrick", "melanin", "white cast", "ashy", "ashiness", "fair", "ebony", "tan", "burn",
      "yoga", "face yoga", "exercise", "exercises", "pranayama", "kapalbhati", "lion pose", "simhasana", "fish face", "gua sha", "lymphatic", "puffiness", "viparita",
      "tvacha", "chehra", "muhase", "daag", "dhoop", "bal", "rukhapan", "khujli", "rusi", "त्वचा", "चेहरा", "पिंपल्स", "दाग", "रूखापन", "सनस्क्रीन", "डैंड्रफ", "रूसी", "विटामिन", "खाना", "योगा",
      "piel", "cara", "granos", "grano", "seco", "seca", "manchas", "protector", "caspa", "rutina", "crema", "alimentos", "dieta", "vitamina", "yoga",
      "peau", "visage", "bouton", "boutons", "solaire", "pellicule", "pellicules", "hydratant", "rougeur", "sécheresse", "aliments", "vitamine", "yoga"
    ];

    if (!domainKeywords.some((kw) => q.includes(kw))) {
      return { text: t("chat.refusal"), isRefusal: true };
    }

    if (/(fitzpatrick|melanin|white cast|ashy|ashiness|type i|type ii|type iii|type iv|type v|type vi)/i.test(q)) {
      return { text: PHANTOM_REPLIES.fitzpatrick[lang] || PHANTOM_REPLIES.fitzpatrick.en, isRefusal: false };
    }
    if (/(yoga|exercise|pranayama|kapalbhati|simhasana|lion pose|fish face|gua sha|lymphatic|puffiness|viparita|योगा)/i.test(q)) {
      return { text: PHANTOM_REPLIES.yoga[lang] || PHANTOM_REPLIES.yoga.en, isRefusal: false };
    }

    if (/(vitamin|serum|niacinamide|retinol|hyaluronic|salicylic|mix|layer|विटामिन|सीरम|vitamina|vitamine)/i.test(q)) {
      return { text: PHANTOM_REPLIES.vitamins[lang] || PHANTOM_REPLIES.vitamins.en, isRefusal: false };
    }
    if (/(diet|food|eat|avoid|sugar|dairy|walnut|zinc|omega|water|alimentos|खाना|का खाईं|डाइट)/i.test(q)) {
      return { text: PHANTOM_REPLIES.diet[lang] || PHANTOM_REPLIES.diet.en, isRefusal: false };
    }
    if (/(pimple|acne|zit|breakout|oily|greasy|shine|blackhead|blemish|muhase|grano|bouton|पिंपल्स|तैलीय)/i.test(q)) {
      return { text: PHANTOM_REPLIES.acne[lang] || PHANTOM_REPLIES.acne.en, isRefusal: false };
    }
    if (/(dandruff|scalp|shampoo|hair|caspa|pellicule|डैंड्रफ|रूसी|खोपड़ी)/i.test(q)) {
      return { text: PHANTOM_REPLIES.dandruff[lang] || PHANTOM_REPLIES.dandruff.en, isRefusal: false };
    }
    if (/(sunscreen|spf|sun|uv|protector|solaire|सनस्क्रीन)/i.test(q)) {
      return { text: PHANTOM_REPLIES.spf[lang] || PHANTOM_REPLIES.spf.en, isRefusal: false };
    }
    if (/(barrier|burn|burning|sting|red|redness|irritat|sensitive|लाली|जलन|rojez|rougeur)/i.test(q)) {
      return { text: PHANTOM_REPLIES.barrier[lang] || PHANTOM_REPLIES.barrier.en, isRefusal: false };
    }
    if (/(dry|tight|flak|peel|hydrate|moisture|खिंच|रूख|सूख|seco|seca|sèche|tirail)/i.test(q)) {
      return { text: PHANTOM_REPLIES.dry[lang] || PHANTOM_REPLIES.dry.en, isRefusal: false };
    }

    return { text: PHANTOM_REPLIES.vitamins[lang] || PHANTOM_REPLIES.vitamins.en, isRefusal: false };
  }

  function showTypingIndicator() {
    removeTypingIndicator();
    const div = document.createElement("div");
    div.className = "chat-msg bot typing";
    div.setAttribute("aria-label", "Phantom AI is typing");
    div.innerHTML = '<div class="typing-dots"><span></span><span></span><span></span></div>';
    els.novaMessages.appendChild(div);
    els.novaMessages.scrollTop = els.novaMessages.scrollHeight;
  }

  function removeTypingIndicator() {
    els.novaMessages.querySelector(".chat-msg.typing")?.remove();
  }

  async function sendPhantomMessage(rawText) {
    const msg = rawText.trim();
    if (!msg || state.isChatSending) return;

    state.isChatSending = true;
    appendChatMessage(msg, "user");
    showTypingIndicator();

    let replyText = null;
    let isRefusal = false;

    const canCallServerless =
      window.location.protocol === "http:" || window.location.protocol === "https:";

    if (canCallServerless) {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15000);
      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: msg,
            history: state.chatHistory.slice(-10)
          }),
          signal: controller.signal
        });
        clearTimeout(timeoutId);

        if (res.ok) {
          const data = await res.json();
          if (data && typeof data.reply === "string" && data.reply.trim()) {
            replyText = data.reply.trim();
            isRefusal = /dedicated skin health/i.test(replyText);
          }
        }
      } catch {
        clearTimeout(timeoutId);
      }
    } else {
      await new Promise((r) => setTimeout(r, 280));
    }

    // Automatic local rule-based fallback if /api/chat is unreachable or unconfigured
    if (!replyText) {
      const local = generatePhantomReply(msg);
      replyText = local.text;
      isRefusal = local.isRefusal;
    }

    removeTypingIndicator();
    appendChatMessage(replyText, "bot", isRefusal);

    state.chatHistory.push({ role: "user", content: msg });
    state.chatHistory.push({ role: "assistant", content: replyText });
    if (state.chatHistory.length > 20) {
      state.chatHistory = state.chatHistory.slice(-20);
    }

    state.isChatSending = false;
  }

  function renderQuickChatChips() {
    const chips = t("chat.chips");
    if (!Array.isArray(chips)) return;
    els.novaQuickChips.innerHTML = chips
      .map((text) => `<button type="button" class="quick-chip-btn">${text}</button>`)
      .join("");

    els.novaQuickChips.querySelectorAll(".quick-chip-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        sendPhantomMessage(btn.textContent);
      });
    });
  }

  function initPhantomAgent() {
    appendChatMessage(t("chat.greeting"), "bot");
    renderQuickChatChips();

    const toggleDrawer = (forceOpen) => {
      const willOpen =
        typeof forceOpen === "boolean"
          ? forceOpen
          : els.novaChatWindow.classList.contains("hidden");
      els.novaChatWindow.classList.toggle("hidden", !willOpen);
      els.btnToggleNovaChat.setAttribute("aria-expanded", String(willOpen));
      if (willOpen) els.novaChatInput.focus();
    };

    els.btnToggleNovaChat.addEventListener("click", () => toggleDrawer());
    els.btnCloseNovaChat.addEventListener("click", () => toggleDrawer(false));

    els.novaChatForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const val = els.novaChatInput.value.trim();
      if (!val) return;
      els.novaChatInput.value = "";
      sendPhantomMessage(val);
    });
  }

  /* ------------------------------------------------------------------------
     20. BOOTSTRAP
     ------------------------------------------------------------------------ */
  function init() {
    initSpotlightHover();
    initViewNavigation();
    initInteractiveHexEmblem();
    initLanguageDropdown();
    initWeather();
    initFitzpatrickSelector();
    initScanPillarTabs();
    initFaceScanner();
    initIssuesAndRoutine();
    initVitaminsView();
    initDietView();
    initFaceYogaView();
    initPhantomAgent();
    applyTranslations();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
