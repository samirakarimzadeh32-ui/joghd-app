import { Capacitor } from '@capacitor/core';
import { TextToSpeech } from '@capacitor-community/text-to-speech';
import { SpeechRecognition } from '@capacitor-community/speech-recognition';
import './style.css';
import './offline-hub.js';

if (Capacitor.isNativePlatform()) {
  document.documentElement.setAttribute('data-platform', 'android');
  document.documentElement.setAttribute('data-capacitor-native', 'true');
} else {
  document.documentElement.setAttribute('data-platform', 'web');
}

(function () {
  const STORAGE_KEY = "JOGHD_APP_STATE_V1";

  const memoryFallback = {};
  function safeGetItem(key) {
    try {
      if (window.localStorage) {
        return window.localStorage.getItem(key);
      }
    } catch (_) {}
    return Object.prototype.hasOwnProperty.call(memoryFallback, key) ? memoryFallback[key] : null;
  }

  function safeSetItem(key, value) {
    try {
      if (window.localStorage) {
        window.localStorage.setItem(key, value);
        return;
      }
    } catch (_) {}
    memoryFallback[key] = String(value);
  }

  function safeRemoveItem(key) {
    try {
      if (window.localStorage) {
        window.localStorage.removeItem(key);
      }
    } catch (_) {}
    delete memoryFallback[key];
  }

  function getTodayIso() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function getYesterdayIso() {
    const dt = new Date();
    dt.setDate(dt.getDate() - 1);
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, "0");
    const d = String(dt.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  const CURRICULUM_UNITS = [
    {
      id: "a0_u1",
      level: "A0",
      levelTitle: "شروع از صفر",
      titleFa: "واحد ۱: سلام و احوالپرسی",
      descFa: "سلام کردن، خداحافظی، تشکر و درخواست مودبانه",
      lessons: [
        {
          id: "a0_u1_l1",
          titleFa: "سلام و خداحافظی",
          objectiveFa: "یادگیری عبارات پایه احوالپرسی و تشکر",
          minutes: 4,
          xpReward: 20,
          teachNoteFa: "در انگلیسی برای سلام رایج از Hello و برای خداحافظی از Goodbye استفاده می‌کنیم.",
          newWords: [
            { id: "w_hello", en: "Hello", fa: "سلام", phonetic: "هِلو", exEn: "Hello, friend!", exFa: "سلام دوست من!" },
            { id: "w_goodbye", en: "Goodbye", fa: "خداحافظ", phonetic: "گودبای", exEn: "Goodbye, see you!", exFa: "خداحافظ، می‌بینمت!" },
            { id: "w_thanks", en: "Thank you", fa: "متشکرم", phonetic: "ثَنک یو", exEn: "Thank you very much.", exFa: "خیلی متشکرم." },
            { id: "w_please", en: "Please", fa: "لطفاً", phonetic: "پلیز", exEn: "Water, please.", exFa: "لطفاً آب." }
          ],
          exercises: [
            {
              type: "MULTIPLE_CHOICE",
              instruction: "معنی کلمه انگلیسی زیر چیست؟",
              prompt: "Hello",
              audioText: "Hello",
              options: ["خداحافظ", "سلام", "لطفاً", "متشکرم"],
              answer: "سلام",
              explanation: "کلمه Hello رایج‌ترین روش سلام کردن به انگلیسی است."
            },
            {
              type: "LISTENING_CHOICE",
              instruction: "به صوت گوش دهید و کلمه صحیح را انتخاب کنید",
              prompt: "پخش صوت کلمه",
              audioText: "Thank you",
              options: ["Goodbye", "Please", "Thank you", "Hello"],
              answer: "Thank you",
              explanation: "عبارت Thank you به معنی «متشکرم» است."
            },
            {
              type: "PICTURE_VOCAB",
              instruction: "کدام گزینه با تصویر مطابقت دارد؟",
              prompt: "خداحافظی دوستانه",
              emoji: "👋",
              options: ["Goodbye", "Please", "Book", "Apple"],
              answer: "Goodbye",
              explanation: "Goodbye برای خداحافظی به کار می‌رود."
            },
            {
              type: "WORD_MATCHING",
              instruction: "کلمات انگلیسی را به معنی فارسی وصل کنید",
              pairs: [
                ["Hello", "سلام"],
                ["Goodbye", "خداحافظ"],
                ["Thank you", "متشکرم"],
                ["Please", "لطفاً"]
              ],
              explanation: "هر چهار کلمه پایه را به درستی متصل کردید."
            },
            {
              type: "TRANSLATION_BUILD",
              instruction: "ترجمه انگلیسی جمله زیر را بسازید",
              prompt: "سلام، متشکرم.",
              bank: ["Hello,", "thank", "you.", "Goodbye"],
              answer: "Hello, thank you.",
              explanation: "Hello به معنی سلام و thank you به معنی متشکرم است."
            },
            {
              type: "CONVERSATION_COMPLETE",
              instruction: "پاسخ مناسب در مکالمه را انتخاب کنید",
              prompt: "A: Hello! Here is your tea.\nB: _____",
              options: ["Thank you!", "Goodbye!", "My name", "No"],
              answer: "Thank you!",
              explanation: "هنگام دریافت تعارف یا کمک، Thank you! مناسب‌ترین پاسخ است."
            },
            {
              type: "FILL_IN_BLANK",
              instruction: "جای خالی را با کلمه مودبانه پر کنید",
              prompt: "Water, _____.",
              options: ["please", "hello", "goodbye", "am"],
              answer: "please",
              explanation: "استفاده از please درخواست را مودبانه می‌کند."
            },
            {
              type: "PRONUNCIATION_SPEAK",
              instruction: "عبارت زیر را با صدای بلند بخوانید",
              prompt: "Hello, thank you",
              audioText: "Hello, thank you",
              answer: "hello thank you",
              explanation: "تمرین تلفظ باعث روان‌تر شدن مکالمه می‌شود."
            }
          ]
        },
        {
          id: "a0_u1_l2",
          titleFa: "صبح بخیر و احوالپرسی",
          objectiveFa: "احوالپرسی در زمان‌های روز و پاسخ دادن به آن",
          minutes: 5,
          xpReward: 25,
          teachNoteFa: "در صبح از Good morning و برای پرسیدن حال از How are you? استفاده می‌کنیم.",
          newWords: [
            { id: "w_morning", en: "Good morning", fa: "صبح بخیر", phonetic: "گود مورنینگ", exEn: "Good morning, Sara!", exFa: "صبح بخیر سارا!" },
            { id: "w_night", en: "Good night", fa: "شب بخیر", phonetic: "گود نایت", exEn: "Good night, sleep well.", exFa: "شب بخیر، خوب بخوابی." },
            { id: "w_how", en: "How are you?", fa: "حالت چطور است؟", phonetic: "هاو آر یو", exEn: "Hello, how are you?", exFa: "سلام، حالت چطور است؟" },
            { id: "w_fine", en: "I am fine", fa: "من خوبم", phonetic: "آی اَم فاین", exEn: "I am fine, thank you.", exFa: "من خوبم، متشکرم." }
          ],
          exercises: [
            {
              type: "MULTIPLE_CHOICE",
              instruction: "معادل «صبح بخیر» به انگلیسی چیست؟",
              prompt: "صبح بخیر",
              audioText: "Good morning",
              options: ["Good night", "Good morning", "Goodbye", "Please"],
              answer: "Good morning",
              explanation: "Morning یعنی صبح و Good morning یعنی صبح بخیر."
            },
            {
              type: "GRAMMAR_PRACTICE",
              instruction: "نکته گرامری: ضمیر I همیشه با فعل am می‌آید.",
              grammarTip: "فرمول ساده: I + am + صفت (مثال: I am fine = من خوبم).",
              prompt: "I ___ fine.",
              options: ["am", "is", "are", "you"],
              answer: "am",
              explanation: "برای فاعل I از فعل am استفاده می‌شود."
            },
            {
              type: "SENTENCE_ORDER",
              instruction: "کلمات به‌هم‌ریخته را به ترتیب درست بچینید",
              prompt: "fine / am / I",
              bank: ["fine", "am", "I"],
              answer: "I am fine",
              explanation: "ترتیب درست: I am fine."
            },
            {
              type: "LISTENING_CHOICE",
              instruction: "به جمله گوش دهید و معنی آن را انتخاب کنید",
              prompt: "پخش صوت جمله",
              audioText: "How are you?",
              options: ["حالت چطور است؟", "اسمت چیست؟", "شب بخیر", "متشکرم"],
              answer: "حالت چطور است؟",
              explanation: "How are you? برای پرسش درباره حال مخاطب به کار می‌رود."
            },
            {
              type: "CONVERSATION_COMPLETE",
              instruction: "مکالمه زیر را کامل کنید",
              prompt: "A: Good morning! How are you?\nB: _____",
              options: ["I am fine, thank you.", "Good night!", "Water, please.", "Goodbye."],
              answer: "I am fine, thank you.",
              explanation: "پاسخ مناسب به How are you عبارت I am fine, thank you است."
            }
          ]
        }
      ]
    },
    {
      id: "a0_u2",
      level: "A0",
      levelTitle: "شروع از صفر",
      titleFa: "واحد ۲: معرفی خود و آزمون مسیر",
      descFa: "گفتن نام و نقش + آزمون جمع‌بندی واحدهای ۱ و ۲",
      lessons: [
        {
          id: "a0_u2_l1",
          titleFa: "معرفی نام و نقش",
          objectiveFa: "معرفی خود با My name is و I am a...",
          minutes: 5,
          xpReward: 25,
          teachNoteFa: "برای معرفی شغل یا نقش مفرد از حرف تعریف a استفاده می‌کنیم: I am a student.",
          newWords: [
            { id: "w_name", en: "Name", fa: "نام / اسم", phonetic: "نِیم", exEn: "My name is Ali.", exFa: "اسم من علی است." },
            { id: "w_student", en: "Student", fa: "دانش‌آموز / دانشجو", phonetic: "استیودِنت", exEn: "I am a student.", exFa: "من یک دانش‌آموز هستم." },
            { id: "w_teacher", en: "Teacher", fa: "معلم", phonetic: "تیچِر", exEn: "She is a teacher.", exFa: "او یک معلم است." }
          ],
          exercises: [
            {
              type: "TRANSLATION_BUILD",
              instruction: "جمله فارسی زیر را به انگلیسی بسازید",
              prompt: "من یک دانش‌آموز هستم.",
              bank: ["I", "am", "a", "student.", "teacher."],
              answer: "I am a student.",
              explanation: "ساختار صحیح جمله: I am a student."
            },
            {
              type: "FILL_IN_BLANK",
              instruction: "جای خالی را کامل کنید",
              prompt: "My _____ is Sara.",
              options: ["name", "fine", "hello", "student"],
              answer: "name",
              explanation: "My name is Sara به معنی «اسم من سارا است» می‌باشد."
            },
            {
              type: "MULTIPLE_CHOICE",
              instruction: "معنی کلمه Teacher چیست؟",
              prompt: "Teacher",
              audioText: "Teacher",
              options: ["پزشک", "دانش‌آموز", "معلم", "دوست"],
              answer: "معلم",
              explanation: "Teacher یعنی معلم."
            }
          ]
        },
        {
          id: "a0_u2_cp",
          titleFa: "آزمون ارزیابی واحد ۱ و ۲",
          objectiveFa: "سنجش تسلط بر احوالپرسی و معرفی خود",
          minutes: 6,
          xpReward: 40,
          isCheckpoint: true,
          teachNoteFa: "در این آزمون مرور، عبارات مهم واحدهای اول و دوم را جمع‌بندی می‌کنیم.",
          newWords: [],
          exercises: [
            {
              type: "MULTIPLE_CHOICE",
              instruction: "ترجمه صحیح «من خوبم، متشکرم» کدام است؟",
              prompt: "من خوبم، متشکرم",
              options: ["I am fine, thank you.", "My name is fine.", "Good night, please.", "I am a teacher."],
              answer: "I am fine, thank you.",
              explanation: "ترجمه دقیق جمله: I am fine, thank you."
            },
            {
              type: "FILL_IN_BLANK",
              instruction: "فعل مناسب را انتخاب کنید",
              prompt: "I ___ a teacher.",
              options: ["am", "is", "are", "be"],
              answer: "am",
              explanation: "همراه با ضمیر I از am استفاده می‌کنیم."
            },
            {
              type: "WORD_MATCHING",
              instruction: "واژگان منتخب را به معنی فارسی وصل کنید",
              pairs: [
                ["Student", "دانش‌آموز"],
                ["Teacher", "معلم"],
                ["Good morning", "صبح بخیر"],
                ["Name", "نام"]
              ],
              explanation: "آفرین! آزمون ارزیابی با موفقیت انجام شد."
            }
          ]
        }
      ]
    },
    {
      id: "a1_u1",
      level: "A1",
      levelTitle: "مبتدی",
      titleFa: "Unit 1: Daily Life & Food",
      descFa: "کارهای روزمره و خوراکی‌های پرکاربرد در سطح مبتدی",
      lessons: [
        {
          id: "a1_u1_l1",
          titleFa: "زندگی روزمره و خوراکی‌ها",
          objectiveFa: "یادگیری افعال و اسم‌های روزمره در سطح A1",
          minutes: 5,
          xpReward: 30,
          teachNoteFa: "در این درس با واژگان کاربردی زندگی روزانه مثل کار کردن، آب و نان آشنا می‌شوید.",
          newWords: [
            { id: "w_work", en: "Work", fa: "کار کردن", phonetic: "وُرک", exEn: "I work every day.", exFa: "من هر روز کار می‌کنم." },
            { id: "w_water", en: "Water", fa: "آب", phonetic: "واتِر", exEn: "I drink cold water.", exFa: "من آب خنک می‌نوشم." },
            { id: "w_bread", en: "Bread", fa: "نان", phonetic: "برِد", exEn: "Fresh bread is good.", exFa: "نان تازه خوب است." }
          ],
          exercises: [
            {
              type: "MULTIPLE_CHOICE",
              instruction: "معنی کلمه Water چیست؟",
              prompt: "Water",
              audioText: "Water",
              options: ["آب", "نان", "کار", "کتاب"],
              answer: "آب",
              explanation: "Water به معنی آب است."
            },
            {
              type: "LISTENING_CHOICE",
              instruction: "به جمله گوش دهید و معنی درست را انتخاب کنید",
              prompt: "پخش صوت جمله",
              audioText: "I work every day.",
              options: ["من هر روز کار می‌کنم.", "من آب می‌نوشم.", "این نان تازه است.", "او معلم است."],
              answer: "من هر روز کار می‌کنم.",
              explanation: "Work یعنی کار کردن و every day یعنی هر روز."
            },
            {
              type: "SENTENCE_ORDER",
              instruction: "کلمات را مرتب کنید",
              prompt: "day / every / work / I",
              bank: ["day", "every", "work", "I"],
              answer: "I work every day",
              explanation: "ترتیب صحیح: I work every day."
            }
          ]
        }
      ]
    },
    {
      id: "b1_u1",
      level: "B1",
      levelTitle: "متوسط",
      titleFa: "Unit 1: Opinions & Experiences",
      descFa: "بیان دیدگاه و تجربه‌ها در سطح متوسط (B1)",
      lessons: [
        {
          id: "b1_u1_l1",
          titleFa: "بیان نظر و تجربه",
          objectiveFa: "استفاده از واژگان Opinion و Experience در جملات کامل",
          minutes: 6,
          xpReward: 35,
          teachNoteFa: "برای بیان نظر شخصی می‌توانیم از عبارت In my opinion استفاده کنیم.",
          newWords: [
            { id: "w_experience", en: "Experience", fa: "تجربه", phonetic: "اِکسپیریِنس", exEn: "It is a great experience.", exFa: "این یک تجربه عالی است." },
            { id: "w_opinion", en: "Opinion", fa: "نظر / دیدگاه", phonetic: "اُپینیِن", exEn: "In my opinion, practice helps.", exFa: "به نظر من، تمرین کمک می‌کند." }
          ],
          exercises: [
            {
              type: "MULTIPLE_CHOICE",
              instruction: "معنی کلمه Opinion چیست؟",
              prompt: "Opinion",
              audioText: "Opinion",
              options: ["نظر / دیدگاه", "مسافرت", "هواپیما", "صبحانه"],
              answer: "نظر / دیدگاه",
              explanation: "Opinion به معنی نظر یا دیدگاه است."
            },
            {
              type: "FILL_IN_BLANK",
              instruction: "جای خالی را با کلمه مناسب پر کنید",
              prompt: "It is a great _____.",
              options: ["experience", "water", "hello", "please"],
              answer: "experience",
              explanation: "Experience به معنی تجربه است."
            }
          ]
        }
      ]
    }
  ];


  // Independent, level-specific lesson paths. Each topic becomes a full lesson
  // with vocabulary, examples, and varied practice generated below.
  const LEVEL_ORDER = ["A0", "A1", "A2", "B1", "B2", "C1", "C2"];
  const LEVEL_LABELS = {
    A0: "کاملاً مبتدی", A1: "مبتدی", A2: "پایه رو به متوسط",
    B1: "متوسط", B2: "متوسط رو به پیشرفته", C1: "پیشرفته", C2: "تسلط پیشرفته"
  };
  const LEVEL_TOPICS = {
    A0: [
      ["الفبا و صداهای پایه", [["letter","حرف"],["sound","صدا"],["name","نام"],["word","کلمه"],["book","کتاب"],["pen","خودکار"]]],
      ["عددها و رنگ‌ها", [["one","یک"],["two","دو"],["three","سه"],["red","قرمز"],["blue","آبی"],["green","سبز"]]],
      ["خانواده", [["mother","مادر"],["father","پدر"],["sister","خواهر"],["brother","برادر"],["family","خانواده"],["child","کودک"]]],
      ["کلاس و وسایل", [["teacher","معلم"],["student","دانش‌آموز"],["desk","میز"],["chair","صندلی"],["bag","کیف"],["pencil","مداد"]]],
      ["خوراکی‌ها", [["water","آب"],["bread","نان"],["milk","شیر"],["apple","سیب"],["rice","برنج"],["egg","تخم‌مرغ"]]],
      ["خانه و مکان‌ها", [["home","خانه"],["room","اتاق"],["door","در"],["window","پنجره"],["kitchen","آشپزخانه"],["garden","باغچه"]]],
      ["حیوانات", [["cat","گربه"],["dog","سگ"],["bird","پرنده"],["fish","ماهی"],["horse","اسب"],["rabbit","خرگوش"]]],
      ["میوه‌ها و سبزیجات", [["banana","موز"],["orange","پرتقال"],["grape","انگور"],["carrot","هویج"],["potato","سیب‌زمینی"],["tomato","گوجه‌فرنگی"]]],
      ["اعضای بدن", [["head","سر"],["eye","چشم"],["ear","گوش"],["nose","بینی"],["hand","دست"],["foot","پا"]]],
      ["لباس‌های ساده", [["shirt","پیراهن"],["dress","لباس"],["coat","کت"],["hat","کلاه"],["sock","جوراب"],["shoe","کفش"]]],
      ["اسباب‌بازی‌ها", [["ball","توپ"],["doll","عروسک"],["toy","اسباب‌بازی"],["kite","بادبادک"],["car","ماشین"],["train","قطار"]]],
      ["روزها و زمان", [["Monday","دوشنبه"],["Tuesday","سه‌شنبه"],["today","امروز"],["tomorrow","فردا"],["morning","صبح"],["night","شب"]]],
      ["آب‌وهوا", [["sun","خورشید"],["rain","باران"],["snow","برف"],["wind","باد"],["hot","گرم"],["cold","سرد"]]],
      ["احساسات پایه", [["happy","خوشحال"],["sad","ناراحت"],["angry","عصبانی"],["tired","خسته"],["good","خوب"],["bad","بد"]]],
      ["فعل‌های روزمره", [["eat","خوردن"],["drink","نوشیدن"],["go","رفتن"],["come","آمدن"],["see","دیدن"],["like","دوست داشتن"]]],
      ["ضمیرها و معرفی", [["I","من"],["you","تو"],["he","او (مذکر)"],["she","او (مونث)"],["we","ما"],["they","آن‌ها"]]],
      ["اشکال و اندازه‌ها", [["circle","دایره"],["square","مربع"],["triangle","مثلث"],["big","بزرگ"],["small","کوچک"],["long","بلند"]]],
      ["وسایل شخصی", [["phone","تلفن"],["key","کلید"],["wallet","کیف پول"],["watch","ساعت مچی"],["glasses","عینک"],["umbrella","چتر"]]],
      ["مکان‌های شهر", [["school","مدرسه"],["park","پارک"],["shop","مغازه"],["bank","بانک"],["street","خیابان"],["hospital","بیمارستان"]]],
      ["جمله‌های نخستین", [["this","این"],["that","آن"],["is","است"],["are","هستند"],["my","مال من"],["your","مال تو"]]]
    ],
    A1: [
      ["برنامه روزانه", [["morning","صبح"],["evening","عصر"],["breakfast","صبحانه"],["work","کار"],["study","مطالعه کردن"],["sleep","خوابیدن"]]],
      ["زمان و تقویم", [["today","امروز"],["tomorrow","فردا"],["yesterday","دیروز"],["week","هفته"],["month","ماه"],["minute","دقیقه"]]],
      ["لباس و خرید", [["shirt","پیراهن"],["trousers","شلوار"],["shoes","کفش"],["price","قیمت"],["cheap","ارزان"],["size","اندازه"]]],
      ["شهر و مسیر", [["street","خیابان"],["station","ایستگاه"],["market","بازار"],["left","چپ"],["right","راست"],["near","نزدیک"]]],
      ["احساسات و توصیف", [["happy","خوشحال"],["tired","خسته"],["hungry","گرسنه"],["beautiful","زیبا"],["busy","مشغول"],["friendly","مهربان"]]],
      ["سلامت پایه", [["doctor","پزشک"],["nurse","پرستار"],["medicine","دارو"],["headache","سردرد"],["healthy","سالم"],["hospital","بیمارستان"]]]
    ],
    A2: [
      ["سفر و اقامت", [["passport","گذرنامه"],["luggage","بار سفر"],["reservation","رزرو"],["arrival","ورود"],["departure","حرکت"],["accommodation","محل اقامت"]]],
      ["رستوران و سفارش", [["menu","منو"],["order","سفارش"],["bill","صورتحساب"],["delicious","خوشمزه"],["ingredient","ماده غذایی"],["dessert","دسر"]]],
      ["رفت‌وآمد", [["traffic","ترافیک"],["journey","سفر"],["platform","سکو"],["ticket","بلیت"],["direction","جهت"],["crossroad","چهارراه"]]],
      ["تندرستی و سبک زندگی", [["exercise","ورزش"],["diet","رژیم غذایی"],["symptom","نشانه بیماری"],["appointment","قرار ملاقات"],["recovery","بهبودی"],["stress","فشار روانی"]]],
      ["ارتباطات روزمره", [["message","پیام"],["invite","دعوت کردن"],["reply","پاسخ دادن"],["conversation","گفت‌وگو"],["promise","قول"],["suggest","پیشنهاد دادن"]]],
      ["طبیعت و آب‌وهوا", [["weather","آب‌وهوا"],["temperature","دما"],["forest","جنگل"],["coast","ساحل"],["wildlife","حیات وحش"],["pollution","آلودگی"]]]
    ],
    B1: [
      ["کار و حرفه", [["career","مسیر شغلی"],["colleague","همکار"],["deadline","مهلت نهایی"],["salary","حقوق"],["responsibility","مسئولیت"],["promotion","ارتقای شغلی"]]],
      ["آموزش و یادگیری", [["assignment","تکلیف"],["research","پژوهش"],["degree","مدرک دانشگاهی"],["lecture","سخنرانی درسی"],["skill","مهارت"],["feedback","بازخورد"]]],
      ["رسانه و فناوری", [["device","دستگاه"],["privacy","حریم خصوصی"],["account","حساب کاربری"],["upload","بارگذاری کردن"],["source","منبع"],["headline","تیتر"]]],
      ["دیدگاه و استدلال", [["opinion","نظر"],["evidence","مدرک"],["argument","استدلال"],["claim","ادعا"],["benefit","مزیت"],["drawback","نقطه ضعف"]]],
      ["جامعه و روابط", [["community","جامعه محلی"],["volunteer","داوطلب"],["equality","برابری"],["custom","رسم"],["relationship","رابطه"],["support","حمایت"]]],
      ["محیط زیست", [["climate","اقلیم"],["resource","منبع"],["waste","زباله"],["recycle","بازیافت کردن"],["conservation","حفاظت"],["renewable","تجدیدپذیر"]]]
    ],
    B2: [
      ["اقتصاد و تجارت", [["investment","سرمایه‌گذاری"],["revenue","درآمد"],["consumer","مصرف‌کننده"],["competition","رقابت"],["strategy","راهبرد"],["negotiation","مذاکره"]]],
      ["فناوری پیشرفته", [["algorithm","الگوریتم"],["automation","خودکارسازی"],["cybersecurity","امنیت سایبری"],["database","پایگاه داده"],["interface","رابط کاربری"],["innovation","نوآوری"]]],
      ["سیاست و جامعه", [["policy","سیاست‌گذاری"],["legislation","قانون‌گذاری"],["authority","اختیار"],["citizenship","شهروندی"],["welfare","رفاه"],["discrimination","تبعیض"]]],
      ["محیط و پایداری", [["emission","انتشار آلاینده"],["biodiversity","تنوع زیستی"],["sustainability","پایداری"],["shortage","کمبود"],["ecosystem","بوم‌سازگان"],["mitigation","کاهش اثر"]]],
      ["فرهنگ و هنر", [["heritage","میراث"],["exhibition","نمایشگاه"],["interpretation","تفسیر"],["audience","مخاطب"],["masterpiece","شاهکار"],["contemporary","معاصر"]]],
      ["ارتباط حرفه‌ای", [["persuasive","متقاعدکننده"],["clarify","روشن کردن"],["emphasize","تأکید کردن"],["summarize","خلاصه کردن"],["negotiate","مذاکره کردن"],["collaborate","همکاری کردن"]]]
    ],
    C1: [
      ["پژوهش و دانشگاه", [["hypothesis","فرضیه"],["methodology","روش‌شناسی"],["empirical","تجربی"],["findings","یافته‌ها"],["variable","متغیر"],["framework","چارچوب"]]],
      ["تفکر انتقادی", [["assumption","پیش‌فرض"],["inference","استنباط"],["ambiguity","ابهام"],["bias","سوگیری"],["validity","اعتبار"],["contradiction","تناقض"]]],
      ["زبان و معنا", [["connotation","بار معنایی"],["implication","دلالت ضمنی"],["idiomatic","اصطلاحی"],["rhetoric","فن بیان"],["subtlety","ظرافت"],["coherence","انسجام"]]],
      ["اقتصاد کلان", [["inequality","نابرابری"],["expenditure","مخارج"],["fiscal","مالیاتی"],["monetary","پولی"],["incentive","مشوق"],["productivity","بهره‌وری"]]],
      ["اخلاق و فلسفه", [["autonomy","خودمختاری"],["integrity","درستکاری"],["ethical","اخلاقی"],["paradox","تناقض‌نما"],["principle","اصل"],["conscience","وجدان"]]],
      ["تحلیل و نگارش", [["synthesize","ترکیب و تلفیق کردن"],["evaluate","ارزیابی کردن"],["substantiate","مستند کردن"],["elaborate","بسط دادن"],["articulate","بیان روشن کردن"],["nuance","ظرافت معنایی"]]]
    ],
    C2: [
      ["اصطلاحات دقیق", [["ubiquitous","همه‌جا حاضر"],["ephemeral","گذرا"],["meticulous","بسیار دقیق"],["ambivalent","دوگانه‌احساس"],["pragmatic","عمل‌گرا"],["intricate","پیچیده و ظریف"]]],
      ["بیان بلاغی", [["eloquence","فصاحت"],["irony","طنز کنایه‌آمیز"],["hyperbole","اغراق"],["understatement","کم‌گویی عمدی"],["allusion","تلمیح"],["juxtaposition","هم‌نشانی"]]],
      ["مفاهیم انتزاعی", [["ineffable","توصیف‌ناپذیر"],["transience","ناپایداری"],["dichotomy","دوگانگی"],["subjectivity","ذهنیت‌گرایی"],["resilience","تاب‌آوری"],["serendipity","کشف خوشایند اتفاقی"]]],
      ["واژگان آکادمیک", [["paradigm","الگوواره"],["discourse","گفتمان"],["taxonomy","رده‌بندی"],["heuristic","میان‌بُر ذهنی"],["proposition","گزاره"],["corollary","نتیجه فرعی"]]],
      ["ترکیب‌های پیشرفته", [["bear in mind","در نظر داشتن"],["come to terms with","کنار آمدن با"],["shed light on","روشن کردن موضوع"],["take precedence","اولویت داشتن"],["draw a distinction","تمایز قائل شدن"],["reach a consensus","به توافق رسیدن"]]],
      ["دقت در استدلال", [["concede","پذیرفتن از روی استدلال"],["refute","رد کردن"],["corroborate","تأیید با شواهد"],["extrapolate","برون‌یابی کردن"],["reconcile","سازگار کردن"],["qualify","محدود و دقیق کردن"]]]
    ]
  };

  // Expanded topic paths: 20 topic lessons for every CEFR/pre-A1 level.
  const LEVEL_TOPIC_EXPANSIONS = {
    A0: [
["حروف بزرگ و کوچک", [["uppercase","حروف بزرگ"],["lowercase","حروف کوچک"],["capital letter","حرف بزرگ"],["small letter","حرف کوچک"],["alphabet","الفبا"],["spell","هجی کردن"]]],
      ["صدای واکه‌ها", [["vowel","واکه"],["short sound","صدای کوتاه"],["long sound","صدای کشیده"],["sound","صدا"],["listen","گوش دادن"],["repeat","تکرار کردن"]]],
      ["ترکیب حروف و تلفظ", [["sh","صدای ش"],["ch","صدای چ"],["th","صدای بین‌دندانی"],["ph","صدای ف"],["ee","صدای ای کشیده"],["oo","صدای او"]]],
      ["دستورهای کلاس", [["listen","گوش کن"],["repeat","تکرار کن"],["open","باز کن"],["close","ببند"],["stand up","بلند شو"],["sit down","بنشین"]]],
      ["عددهای بیشتر", [["four","چهار"],["five","پنج"],["six","شش"],["seven","هفت"],["eight","هشت"],["nine","نه"]]],
      ["وسایل آشپزخانه", [["spoon","قاشق"],["fork","چنگال"],["plate","بشقاب"],["cup","فنجان"],["bowl","کاسه"],["bottle","بطری"]]],
      ["مکان‌های اطراف", [["library","کتابخانه"],["store","فروشگاه"],["street","خیابان"],["restaurant","رستوران"],["playground","زمین بازی"],["bus stop","ایستگاه اتوبوس"]]],
      ["حمل‌ونقل پایه", [["bus","اتوبوس"],["car","ماشین"],["bike","دوچرخه"],["train","قطار"],["plane","هواپیما"],["boat","قایق"]]],
      ["رنگ‌های بیشتر", [["yellow","زرد"],["black","سیاه"],["white","سفید"],["pink","صورتی"],["purple","بنفش"],["brown","قهوه‌ای"]]],
      ["صفت‌های ساده", [["new","جدید"],["old","قدیمی"],["clean","تمیز"],["dirty","کثیف"],["fast","سریع"],["slow","آهسته"]]],
      ["درخواست‌های مودبانه", [["Can I","می‌توانم؟"],["Here you are","بفرمایید"],["Help me","کمکم کن"],["I don't know","نمی‌دانم"],["One more time","یک بار دیگر"],["That's all","همین کافی است"]]]
    ],
    A1: [
["معرفی و اطلاعات شخصی", [["first name","نام کوچک"],["surname","نام خانوادگی"],["address","نشانی"],["nationality","ملیت"],["age","سن"],["birthday","روز تولد"]]],
      ["غذا و آشپزی", [["vegetable","سبزی"],["chicken","مرغ"],["cheese","پنیر"],["soup","سوپ"],["cook","آشپزی کردن"],["hungry","گرسنه"]]],
      ["خانه و کارهای خانه", [["bedroom","اتاق خواب"],["bathroom","حمام"],["floor","کف"],["clean","تمیز کردن"],["wash","شستن"],["comfortable","راحت"]]],
      ["شغل‌ها و محل کار", [["office","دفتر"],["manager","مدیر"],["worker","کارگر"],["meeting","جلسه"],["computer","رایانه"],["busy","مشغول"]]],
      ["ورزش و سرگرمی", [["football","فوتبال"],["swimming","شنا"],["music","موسیقی"],["movie","فیلم"],["hobby","سرگرمی"],["weekend","آخر هفته"]]],
      ["حمل‌ونقل", [["bus","اتوبوس"],["train","قطار"],["car","خودرو"],["bicycle","دوچرخه"],["drive","رانندگی کردن"],["travel","سفر کردن"]]],
      ["آب‌وهوا و فصل‌ها", [["spring","بهار"],["summer","تابستان"],["autumn","پاییز"],["winter","زمستان"],["cloudy","ابری"],["sunny","آفتابی"]]],
      ["بدن و سلامتی روزمره", [["arm","بازو"],["leg","پا"],["stomach","شکم"],["tooth","دندان"],["fever","تب"],["pain","درد"]]],
      ["مکان‌های عمومی", [["library","کتابخانه"],["museum","موزه"],["cinema","سینما"],["supermarket","سوپرمارکت"],["pharmacy","داروخانه"],["post office","اداره پست"]]],
      ["دوستان و روابط", [["friend","دوست"],["neighbor","همسایه"],["kind","مهربان"],["funny","بامزه"],["help","کمک کردن"],["visit","دیدار کردن"]]],
      ["افعال روزانه", [["wake up","بیدار شدن"],["get dressed","لباس پوشیدن"],["leave","ترک کردن"],["arrive","رسیدن"],["start","شروع کردن"],["finish","تمام کردن"]]],
      ["گرامر حال ساده", [["usually","معمولاً"],["often","اغلب"],["sometimes","گاهی"],["never","هرگز"],["always","همیشه"],["every day","هر روز"]]],
      ["سؤال پرسیدن", [["who","چه کسی"],["what","چه چیزی"],["where","کجا"],["when","چه زمانی"],["why","چرا"],["how","چگونه"]]],
      ["مقایسه ساده", [["bigger","بزرگ‌تر"],["smaller","کوچک‌تر"],["cheaper","ارزان‌تر"],["better","بهتر"],["older","قدیمی‌تر"],["than","از (در مقایسه)"]]],
["سفارش غذا و نوشیدنی", [["I'd like","مایلم"],["still water","آب بدون گاز"],["side dish","مخلفات"],["takeaway","بیرون‌بر"],["special","غذای ویژه"],["tip","انعام"]]],
      ["آدرس و مسیر دادن", [["go straight","مستقیم برو"],["turn left","به چپ بپیچ"],["turn right","به راست بپیچ"],["corner","گوشه خیابان"],["traffic lights","چراغ راهنمایی"],["opposite","روبرو"]]],
      ["برنامه هفتگی", [["Monday","دوشنبه"],["Wednesday","چهارشنبه"],["Friday","جمعه"],["every morning","هر صبح"],["twice a week","هفته‌ای دو بار"],["at the weekend","آخر هفته"]]],
      ["کارهای خانه", [["make the bed","تخت را مرتب کردن"],["do the dishes","ظرف شستن"],["take out the rubbish","زباله را بیرون بردن"],["water the plants","به گیاهان آب دادن"],["vacuum","جاروبرقی کشیدن"],["iron","اتو کردن"]]],
      ["پوشش و خرید لباس", [["sleeves","آستین"],["cotton","پنبه"],["wool","پشم"],["changing room","اتاق پرو"],["fit","اندازه بودن"],["comfortable","راحت"]]],
      ["دعوت و قرار ملاقات", [["Are you free?","وقت داری؟"],["Would you like to","دوست داری؟"],["meet up","همدیگر را دیدن"],["at half past six","ساعت شش و نیم"],["That sounds great","عالی به نظر می‌رسد"],["I'm afraid I can't","متأسفانه نمی‌توانم"]]],
      ["توصیف مکان", [["quiet","آرام"],["crowded","شلوغ"],["modern","مدرن"],["historic","تاریخی"],["convenient","مناسب"],["far away","دور"]]],
      ["گذران تعطیلات", [["beach","ساحل"],["camping","اردو زدن"],["sightseeing","بازدید از دیدنی‌ها"],["souvenir","سوغاتی"],["sunbathe","آفتاب گرفتن"],["journey","سفر"]]],
      ["سلامت و عادت‌ها", [["drink water","آب نوشیدن"],["go for a walk","پیاده‌روی کردن"],["sleep early","زود خوابیدن"],["feel better","بهتر شدن"],["take a break","استراحت کردن"],["stay active","فعال ماندن"]]],
      ["ایمیل و پیام کوتاه", [["Hi there","سلام"],["I'm writing to","این پیام را می‌نویسم تا"],["Could you","ممکن است"],["Let me know","به من اطلاع بده"],["Best wishes","با بهترین آرزوها"],["Talk soon","به‌زودی صحبت می‌کنیم"]]]
    ],
    A2: [
["هتل و اقامت", [["reception","پذیرش"],["single room","اتاق یک‌نفره"],["double room","اتاق دونفره"],["available","موجود"],["check in","پذیرش شدن"],["check out","تسویه و خروج"]]],
      ["فرودگاه و پرواز", [["boarding pass","کارت پرواز"],["gate","گیت"],["flight","پرواز"],["luggage","بار سفر"],["delayed","با تأخیر"],["destination","مقصد"]]],
      ["خاطرات و گذشته", [["childhood","کودکی"],["memory","خاطره"],["visited","بازدید کرد"],["decided","تصمیم گرفت"],["happened","اتفاق افتاد"],["remember","به یاد آوردن"]]],
      ["برنامه‌ریزی آینده", [["plan","برنامه"],["arrangement","ترتیب و برنامه‌ریزی"],["probably","احتمالاً"],["expect","انتظار داشتن"],["appointment","قرار"],["schedule","برنامه زمانی"]]],
      ["خرید و خدمات", [["refund","بازپرداخت"],["receipt","رسید"],["exchange","تعویض"],["customer","مشتری"],["discount","تخفیف"],["complaint","شکایت"]]],
      ["توصیف شخصیت", [["patient","صبور"],["generous","سخاوتمند"],["honest","صادق"],["reliable","قابل اعتماد"],["shy","خجالتی"],["confident","بااعتمادبه‌نفس"]]],
      ["ارتباط تلفنی", [["call back","دوباره تماس گرفتن"],["voicemail","پیام صوتی"],["line","خط تلفن"],["hold on","منتظر ماندن"],["available","در دسترس"],["message","پیام"]]],
      ["رسانه و اینترنت", [["website","وب‌سایت"],["download","بارگیری کردن"],["password","گذرواژه"],["search","جست‌وجو"],["social media","رسانه اجتماعی"],["online","آنلاین"]]],
      ["آموزش و کلاس", [["course","دوره"],["exam","امتحان"],["pass","قبول شدن"],["fail","رد شدن"],["improve","بهبود دادن"],["practice","تمرین"]]],
      ["محیط زیست روزمره", [["rubbish","زباله"],["plastic","پلاستیک"],["reusable","چندبارمصرف"],["save energy","صرفه‌جویی انرژی"],["public transport","حمل‌ونقل عمومی"],["protect","محافظت کردن"]]],
      ["مکالمه و دعوت", [["Would you like","مایلی؟"],["invitation","دعوت‌نامه"],["accept","پذیرفتن"],["refuse","رد کردن"],["perhaps","شاید"],["looking forward to","مشتاق بودن"]]],
      ["افعال عبارتی پایه", [["look for","دنبال چیزی گشتن"],["find out","متوجه شدن"],["turn on","روشن کردن"],["turn off","خاموش کردن"],["pick up","برداشتن"],["give up","تسلیم شدن"]]],
      ["تجربه و حال کامل", [["ever","تا به حال"],["never","هرگز"],["already","قبلاً"],["yet","هنوز"],["recently","اخیراً"],["experience","تجربه"]]],
      ["مقایسه و انتخاب", [["although","اگرچه"],["however","با این حال"],["cheerful","شاد"],["convenient","راحت و مناسب"],["crowded","شلوغ"],["prefer","ترجیح دادن"]]],
["رزرو و تغییر برنامه سفر", [["availability","ظرفیت خالی"],["confirm","تأیید کردن"],["cancel","لغو کردن"],["postpone","عقب انداختن"],["booking reference","شماره رزرو"],["alternative","جایگزین"]]],
      ["حوادث و اتفاقات", [["accident","حادثه"],["fortunately","خوشبختانه"],["unfortunately","متأسفانه"],["injured","آسیب‌دیده"],["escape","فرار کردن"],["rescue","نجات دادن"]]],
      ["پول و امور بانکی", [["withdraw","برداشت کردن"],["deposit","واریز کردن"],["exchange rate","نرخ تبدیل"],["cash machine","خودپرداز"],["bank account","حساب بانکی"],["fee","کارمزد"]]],
      ["رسانه و نقد فیلم", [["review","نقد"],["director","کارگردان"],["actor","بازیگر"],["scene","صحنه"],["soundtrack","موسیقی متن"],["recommendation","پیشنهاد"]]],
      ["مناسبت‌ها و جشن‌ها", [["anniversary","سالگرد"],["wedding","عروسی"],["ceremony","مراسم"],["guest","مهمان"],["decorate","تزئین کردن"],["celebration","جشن"]]],
      ["کار و درخواست شغل", [["application","درخواست"],["part-time","پاره‌وقت"],["full-time","تمام‌وقت"],["interview","مصاحبه"],["experience","سابقه"],["employer","کارفرما"]]],
      ["توصیف شهر و روستا", [["suburb","حومه شهر"],["countryside","حومه روستایی"],["facility","امکانات"],["local","محلی"],["historic","تاریخی"],["population","جمعیت"]]],
      ["ارتباط و سوءتفاهم", [["misunderstand","بد برداشت کردن"],["explain","توضیح دادن"],["mean","منظور داشتن"],["interrupt","وسط حرف آمدن"],["apologize","عذرخواهی کردن"],["clarify","روشن کردن"]]],
      ["افعال چندبخشی در سفر", [["set off","راه افتادن"],["get on","سوار شدن"],["get off","پیاده شدن"],["run out of","تمام کردن"],["look around","گشت‌وگذار کردن"],["check in","پذیرش شدن"]]],
      ["روایت خاطره", [["at first","در ابتدا"],["afterwards","پس از آن"],["eventually","سرانجام"],["by the time","تا زمانی که"],["while","درحالی‌که"],["as a result","در نتیجه"]]]
    ],
    B1: [
["مصاحبه شغلی", [["qualification","صلاحیت"],["strength","نقطه قوت"],["weakness","نقطه ضعف"],["candidate","نامزد شغل"],["hire","استخدام کردن"],["salary expectation","حقوق مورد انتظار"]]],
      ["ارائه و سخنرانی", [["audience","مخاطبان"],["outline","طرح کلی"],["slide","اسلاید"],["introduce","معرفی کردن"],["highlight","برجسته کردن"],["conclude","نتیجه‌گیری کردن"]]],
      ["رسانه و خبر", [["broadcast","پخش کردن"],["reporter","خبرنگار"],["reliable source","منبع معتبر"],["breaking news","خبر فوری"],["coverage","پوشش خبری"],["misleading","گمراه‌کننده"]]],
      ["روابط و تعارض", [["misunderstanding","سوءتفاهم"],["apologize","عذرخواهی کردن"],["compromise","سازش"],["resolve","حل کردن"],["argument","بحث"],["trust","اعتماد"]]],
      ["داستان‌گویی", [["meanwhile","در همین حین"],["eventually","سرانجام"],["suddenly","ناگهان"],["unfortunately","متأسفانه"],["realize","متوجه شدن"],["escape","فرار کردن"]]],
      ["شرطی‌ها", [["unless","مگر اینکه"],["provided that","به شرط اینکه"],["as long as","تا زمانی که"],["otherwise","در غیر این صورت"],["regret","پشیمانی"],["possibility","احتمال"]]],
      ["افعال عبارتی", [["carry on","ادامه دادن"],["put off","به تعویق انداختن"],["run out of","تمام کردن"],["get along","کنار آمدن"],["look after","مراقبت کردن"],["deal with","رسیدگی کردن"]]],
      ["تحصیل و دانشگاه", [["scholarship","بورسیه"],["tuition","شهریه"],["lecture hall","سالن سخنرانی"],["submit","تحویل دادن"],["plagiarism","سرقت علمی"],["graduate","فارغ‌التحصیل شدن"]]],
      ["کار داوطلبانه و اجتماع", [["charity","خیریه"],["fundraise","جمع‌آوری کمک مالی"],["donation","کمک مالی"],["campaign","کارزار"],["shelter","پناهگاه"],["awareness","آگاهی"]]],
      ["سلامت روان و تعادل", [["well-being","بهزیستی"],["burnout","فرسودگی"],["cope with","کنار آمدن با"],["pressure","فشار"],["relaxation","آرام‌سازی"],["work-life balance","تعادل کار و زندگی"]]],
      ["نوشتن ایمیل رسمی", [["regarding","در رابطه با"],["furthermore","علاوه بر این"],["attach","پیوست کردن"],["request","درخواست"],["appreciate","قدردانی کردن"],["sincerely","با احترام"]]],
      ["تکنولوژی در زندگی", [["artificial intelligence","هوش مصنوعی"],["data","داده"],["digital footprint","ردپای دیجیتال"],["cybercrime","جرم سایبری"],["update","به‌روزرسانی"],["accessibility","دسترس‌پذیری"]]],
      ["توصیف تغییرات", [["increase","افزایش یافتن"],["decline","کاهش یافتن"],["gradually","به‌تدریج"],["significantly","به‌طور چشمگیر"],["remain stable","ثابت ماندن"],["trend","روند"]]],
      ["بحث و توافق", [["whereas","درحالی‌که"],["nevertheless","بااین‌وجود"],["in contrast","در مقابل"],["to some extent","تا حدی"],["point of view","دیدگاه"],["convince","متقاعد کردن"]]],
["مصاحبه و مسیر شغلی", [["career path","مسیر شغلی"],["transferable skill","مهارت قابل انتقال"],["probation","دوره آزمایشی"],["reference","معرف"],["appraisal","ارزیابی عملکرد"],["workload","حجم کار"]]],
      ["ارائه و سخنرانی", [["opening remark","سخن آغازین"],["key point","نکته اصلی"],["visual aid","ابزار بصری"],["audience engagement","تعامل با مخاطب"],["Q&A session","بخش پرسش و پاسخ"],["closing statement","سخن پایانی"]]],
      ["مقاله و انسجام متن", [["topic sentence","جمله موضوعی"],["evidence","شاهد"],["elaboration","بسط مطلب"],["linking phrase","عبارت پیونددهنده"],["counterpoint","دیدگاه مخالف"],["thesis statement","گزاره محوری"]]],
      ["گزارش و خلاصه‌سازی", [["overview","مرور کلی"],["key finding","یافته اصلی"],["in brief","به اختصار"],["in contrast","در مقابل"],["according to","بر اساس"],["in conclusion","در نتیجه‌گیری"]]],
      ["اخبار و اعتبار منبع", [["breaking news","خبر فوری"],["editorial","سرمقاله"],["press release","بیانیه خبری"],["eyewitness","شاهد عینی"],["fact-check","راستی‌آزمایی"],["misinformation","اطلاعات نادرست"]]],
      ["تجربه و روایت", [["once in a while","هر از گاهی"],["looking back","با نگاهی به گذشته"],["it turned out","معلوم شد"],["in the meantime","در این فاصله"],["to my surprise","با تعجب من"],["long story short","خلاصه کلام"]]],
      ["شرطی و پیامد", [["as long as","به شرط آنکه"],["even if","حتی اگر"],["in case","در صورتی که"],["otherwise","وگرنه"],["provided that","مشروط بر اینکه"],["consequence","پیامد"]]],
      ["بیان احساسات دقیق", [["overwhelmed","از شدت احساسات درمانده"],["disappointed","ناامید"],["appreciative","قدردان"],["hesitant","مردد"],["frustrated","کلافه"],["reassured","خاطر‌جمع"]]],
      ["محیط زیست و اقدام", [["renewable energy","انرژی تجدیدپذیر"],["conservation","حفاظت"],["single-use","یک‌بارمصرف"],["carbon emissions","انتشار کربن"],["habitat loss","از دست رفتن زیستگاه"],["awareness campaign","کارزار آگاهی‌بخشی"]]],
      ["مکالمه غیرمنتظره", [["to be honest","راستش را بخواهی"],["that reminds me","این مرا یاد ... انداخت"],["I hadn't thought of that","به آن فکر نکرده بودم"],["what I mean is","منظورم این است"],["fair point","نکته درستی است"],["let me rephrase","بگذار جور دیگری بگویم"]]]
    ],
    B2: [
["مذاکره و چانه‌زنی", [["counteroffer","پیشنهاد متقابل"],["concession","امتیازدهی"],["mutual benefit","سود متقابل"],["bargain","چانه‌زنی"],["terms and conditions","شرایط و ضوابط"],["deadlock","بن‌بست"]]],
      ["مقاله استدلالی", [["thesis statement","گزاره اصلی"],["counterargument","استدلال مخالف"],["rebuttal","پاسخ به استدلال مخالف"],["coherent","منسجم"],["compelling","قانع‌کننده"],["evidence-based","مبتنی بر شواهد"]]],
      ["گزارش و تحلیل داده", [["figure","رقم"],["proportion","نسبت"],["fluctuate","نوسان داشتن"],["account for","تشکیل دادن"],["respectively","به‌ترتیب"],["marginal","جزئی"]]],
      ["زبان حقوقی و مقررات", [["compliance","رعایت مقررات"],["liability","مسئولیت حقوقی"],["jurisdiction","صلاحیت قضایی"],["contractual","قراردادی"],["enforce","اجرا کردن"],["breach","نقض"]]],
      ["اقتصاد و بازار", [["inflation","تورم"],["recession","رکود"],["supply chain","زنجیره تأمین"],["market share","سهم بازار"],["profit margin","حاشیه سود"],["volatile","پرنوسان"]]],
      ["روان‌شناسی و رفتار", [["cognitive","شناختی"],["perception","ادراک"],["motivation","انگیزه"],["reinforce","تقویت کردن"],["habitual","عادتی"],["self-aware","خودآگاه"]]],
      ["رسانه و سواد اطلاعاتی", [["fact-check","راستی‌آزمایی"],["source credibility","اعتبار منبع"],["editorial","سرمقاله"],["sensationalism","هیجان‌سازی رسانه‌ای"],["agenda","دستور کار"],["manipulate","دست‌کاری کردن"]]],
      ["محیط زیست و سیاست", [["carbon footprint","ردپای کربن"],["deforestation","جنگل‌زدایی"],["conservation","حفاظت"],["regulation","مقررات"],["offset","جبران کردن"],["resilient","تاب‌آور"]]],
      ["زبان رسمی و غیررسمی", [["colloquial","محاوره‌ای"],["formal register","سبک رسمی"],["courteous","مودبانه"],["blunt","بی‌پرده"],["tactful","با ملاحظه"],["appropriate","مناسب"]]],
      ["اصطلاحات طبیعی", [["break the ice","یخ جمع را شکستن"],["on the same page","هم‌نظر بودن"],["a long shot","احتمال کم"],["under the weather","ناخوش"],["keep someone posted","در جریان گذاشتن"],["cut corners","سرهم‌بندی کردن"]]],
      ["فناوری و اخلاق", [["algorithmic bias","سوگیری الگوریتمی"],["data breach","نشت داده"],["surveillance","نظارت"],["consent","رضایت"],["transparency","شفافیت"],["accountability","پاسخ‌گویی"]]],
      ["سخنرانی متقاعدکننده", [["rhetorical question","پرسش بلاغی"],["anecdote","حکایت کوتاه"],["emphasis","تأکید"],["call to action","دعوت به اقدام"],["engage","درگیر کردن"],["address concerns","پرداختن به نگرانی‌ها"]]],
      ["افعال و ساختارهای پیشرفته", [["had it not been","اگر نبود"],["were it not for","اگر نبود"],["not only ... but also","نه تنها... بلکه"],["regardless of","صرف‌نظر از"],["in light of","با توجه به"],["consequently","در نتیجه"]]],
      ["فرهنگ و هویت", [["cultural heritage","میراث فرهنگی"],["assimilation","همگون‌سازی"],["stereotype","کلیشه"],["diversity","تنوع"],["belonging","احساس تعلق"],["intercultural","بینافرهنگی"]]],
["مذاکره و توافق", [["terms and conditions","شرایط و ضوابط"],["mutual benefit","منفعت متقابل"],["binding agreement","توافق الزام‌آور"],["settlement","توافق نهایی"],["bargaining position","موضع چانه‌زنی"],["dispute resolution","حل اختلاف"]]],
      ["مقاله استدلالی پیشرفته", [["thesis","گزاره اصلی"],["substantiation","اثبات و مستندسازی"],["counterclaim","ادعای متقابل"],["rebuttal","پاسخ نقضی"],["logical consistency","سازگاری منطقی"],["conclusion","نتیجه‌گیری"]]],
      ["گزارش تحلیلی", [["scope","دامنه"],["methodology","روش‌شناسی"],["trend","روند"],["correlation","همبستگی"],["outlier","داده پرت"],["recommendation","توصیه"]]],
      ["فیلم و گفتار طبیعی", [["slang","زبان عامیانه"],["mutter","زیر لب گفتن"],["overlap","هم‌زمانی گفتار"],["sarcastic","طعنه‌آمیز"],["mumble","نامفهوم زمزمه کردن"],["subtitles","زیرنویس"]]],
      ["شرطی‌های ترکیبی در بافت", [["had it not been for","اگر ... نبود"],["but for","اگر نبود"],["would have been","می‌بود"],["otherwise","در غیر این صورت"],["in hindsight","با نگاه به گذشته"],["counterfactual","خلاف‌واقع"]]],
      ["ساختارهای وارونه", [["hardly had","به‌محض اینکه"],["not only","نه تنها"],["under no circumstances","تحت هیچ شرایطی"],["little did","اصلاً نمی‌دانست"],["only when","فقط زمانی که"],["no sooner","به‌محض اینکه"]]],
      ["نوشتار رسمی", [["hereby","بدین‌وسیله"],["pursuant to","مطابق با"],["with regard to","در ارتباط با"],["enclosed","پیوست‌شده"],["aforementioned","پیش‌گفته"],["whereas","حال آنکه"]]],
      ["تحلیل داده و فناوری", [["data integrity","یکپارچگی داده"],["encryption","رمزنگاری"],["scalability","مقیاس‌پذیری"],["deployment","استقرار"],["bias in data","سوگیری در داده"],["algorithmic","الگوریتمی"]]],
      ["اقتصاد و بازار جهانی", [["tariff","تعرفه"],["fiscal deficit","کسری بودجه"],["market volatility","نوسان بازار"],["trade barrier","مانع تجاری"],["labour market","بازار کار"],["consumer confidence","اعتماد مصرف‌کننده"]]],
      ["سیاست عمومی و جامعه", [["public expenditure","هزینه عمومی"],["regulatory framework","چارچوب مقرراتی"],["social cohesion","انسجام اجتماعی"],["civil liberties","آزادی‌های مدنی"],["policy outcome","نتیجه سیاست"],["institutional trust","اعتماد نهادی"]]]
    ],
    C1: [
["روش‌شناسی پژوهش", [["qualitative","کیفی"],["quantitative","کمی"],["sampling","نمونه‌گیری"],["replicate","تکرارپذیر کردن"],["peer review","داوری همتا"],["limitation","محدودیت"]]],
      ["نگارش دانشگاهی", [["abstract","چکیده"],["literature review","مرور ادبیات"],["citation","ارجاع"],["plagiarism","سرقت علمی"],["dissertation","رساله"],["implications","پیامدها"]]],
      ["گفتمان و بلاغت", [["register","سطح زبانی"],["metaphor","استعاره"],["framing","چارچوب‌بندی"],["presupposition","پیش‌انگاره"],["discourse marker","نشانگر گفتمان"],["persuasive appeal","تمهید اقناعی"]]],
      ["سیاست عمومی", [["governance","حکمرانی"],["stakeholder","ذی‌نفع"],["implementation","اجرا"],["oversight","نظارت عالی"],["accountability","پاسخ‌گویی"],["public mandate","پشتوانه عمومی"]]],
      ["اقتصاد و توسعه", [["macroeconomic","کلان‌اقتصادی"],["redistribution","بازتوزیع"],["externality","اثر بیرونی"],["fiscal policy","سیاست مالی"],["labor market","بازار کار"],["structural reform","اصلاح ساختاری"]]],
      ["اخلاق کاربردی", [["moral dilemma","دوراهی اخلاقی"],["conflict of interest","تعارض منافع"],["proportionality","تناسب"],["impartiality","بی‌طرفی"],["integrity","درستکاری"],["accountable","پاسخ‌گو"]]],
      ["ادبیات و نقد", [["narrative voice","صدای روایت"],["subtext","معنای ضمنی"],["motif","بن‌مایه"],["foreshadowing","پیش‌آگاهی"],["ambiguity","ابهام"],["characterization","شخصیت‌پردازی"]]],
      ["مذاکره سطح بالا", [["leverage","اهرم فشار"],["alignment","هم‌سویی"],["deliberation","سنجش و شور"],["trade-off","موازنه بده‌بستان"],["contingency","شرط احتمالی"],["concession","امتیاز"]]],
      ["ظرافت معنایی", [["connotation","بار معنایی"],["denotation","معنای صریح"],["euphemism","حسن تعبیر"],["understatement","کم‌گویی"],["qualifier","قید محدودکننده"],["hedging","بیان محتاطانه"]]],
      ["علم و فناوری", [["breakthrough","دستاورد بزرگ"],["replicability","تکرارپذیری"],["emerging technology","فناوری نوظهور"],["ethical oversight","نظارت اخلاقی"],["deployment","استقرار"],["unintended consequence","پیامد ناخواسته"]]],
      ["جامعه‌شناسی", [["social mobility","تحرک اجتماعی"],["stratification","قشربندی"],["marginalization","به‌حاشیه‌رانی"],["collective identity","هویت جمعی"],["social cohesion","انسجام اجتماعی"],["institutional","نهادی"]]],
      ["تحلیل انتقادی", [["scrutinize","موشکافی کردن"],["corroborate","تأیید با شواهد"],["undermine","تضعیف کردن"],["extrapolate","برون‌یابی کردن"],["substantiate","مستند کردن"],["reconcile","آشتی دادن"]]],
      ["سبک و لحن", [["acerbic","نیش‌دار"],["measured","سنجیده"],["authoritative","معتبر و قاطع"],["contemplative","متفکرانه"],["derisive","تمسخرآمیز"],["ambiguous","دوپهلو"]]],
      ["محیط زیست پیشرفته", [["biodiversity loss","کاهش تنوع زیستی"],["carbon sequestration","جذب کربن"],["circular economy","اقتصاد چرخشی"],["ecological threshold","آستانه بوم‌شناختی"],["degradation","تخریب"],["stewardship","سرپرستی مسئولانه"]]],
["نگارش و انتشار پژوهش", [["peer-reviewed","داوری‌شده"],["research gap","خلأ پژوهشی"],["operationalize","تعریف عملیاتی کردن"],["replication","تکرار پژوهش"],["appendix","پیوست"],["bibliography","کتاب‌نامه"]]],
      ["تحلیل گفتمان انتقادی", [["ideological framing","چارچوب‌بندی ایدئولوژیک"],["power asymmetry","عدم تقارن قدرت"],["discursive practice","کنش گفتمانی"],["legitimation","مشروعیت‌بخشی"],["agency","عاملیت"],["positioning","موضع‌دهی"]]],
      ["ادبیات و روایت", [["free indirect discourse","گفتار غیرمستقیم آزاد"],["unreliable narrator","راوی ناموثق"],["foreshadowing","پیش‌آگاهی"],["intertextual reference","ارجاع بینامتنی"],["narrative distance","فاصله روایی"],["polyphony","چندصدایی"]]],
      ["زبان حقوقی و سیاست", [["jurisprudence","فلسفه حقوق"],["due process","دادرسی منصفانه"],["statutory interpretation","تفسیر قانون"],["proportionality","تناسب"],["jurisdictional","مربوط به صلاحیت قضایی"],["precedent-setting","سابقه‌ساز"]]],
      ["استدلال و مغالطه", [["straw man","مرد پوشالی"],["false dichotomy","دوگانه کاذب"],["circular reasoning","استدلال دوری"],["non sequitur","نتیجه نامربوط"],["burden of proof","بار اثبات"],["ad hominem","حمله شخصی"]]],
      ["دیپلماسی و مذاکره", [["confidence-building","اعتمادساز"],["back-channel","مسیر غیررسمی"],["bilateral accord","توافق دوجانبه"],["sovereign immunity","مصونیت حاکمیتی"],["de-escalation","تنش‌زدایی"],["diplomatic leverage","اهرم دیپلماتیک"]]],
      ["ظرافت‌های معنایی", [["pejorative","دارای بار منفی"],["laudatory","ستایش‌آمیز"],["equivocal","دوپهلو"],["derogatory","تحقیرآمیز"],["tentative","موقت و محتاطانه"],["qualified claim","ادعای مقید"]]],
      ["طنز و کنایه پیشرفته", [["dry wit","طنز خشک"],["self-deprecation","خودتحقیری طنزآمیز"],["parody","نقیضه"],["lampoon","هجو تند"],["double entendre","ایهام دوگانه"],["deadpan delivery","اجرای بی‌حالت طنز"]]],
      ["ارتباط بین‌فرهنگی", [["high-context","بافت‌محور"],["low-context","صریح و کم‌بافت"],["face negotiation","مدیریت آبرو"],["cultural script","الگوی فرهنگی"],["pragmatic failure","ناکامی کاربردشناختی"],["code-switching","تغییر رمز زبانی"]]],
      ["زبان تخصصی و حرفه‌ای", [["due diligence","بررسی موشکافانه"],["fiduciary duty","وظیفه امانی"],["materiality","اهمیت ماهوی"],["contingent liability","بدهی احتمالی"],["strategic alignment","هم‌راستایی راهبردی"],["governance model","الگوی حاکمیت"]]]
    ],
    C2: [
["واژگان ادبی نادر", [["recondite","دشوارفهم"],["obfuscate","مبهم‌سازی کردن"],["perspicacious","تیزبین"],["inchoate","نارس و شکل‌نگرفته"],["trenchant","برنده و نافذ"],["sesquipedalian","درازواژه‌پسند"]]],
      ["طنز و کنایه", [["deadpan","طنز خشک"],["sarcasm","طعنه"],["parody","نقیضه"],["lampoon","هجو کردن"],["innuendo","کنایه تلویحی"],["pastiche","تقلید سبکی"]]],
      ["فلسفه زبان", [["referent","مرجع زبانی"],["semantic","معنایی"],["pragmatics","کاربردشناسی"],["polysemy","چندمعنایی"],["prescriptivism","تجویزگرایی"],["deconstruction","واسازی"]]],
      ["استدلال پیچیده", [["concede","پذیرفتن"],["rebut","پاسخ نقضی دادن"],["qualify","مقید کردن"],["circumvent","دور زدن"],["entail","مستلزم بودن"],["invalidate","بی‌اعتبار کردن"]]],
      ["سبک‌شناسی", [["archaism","باستان‌گرایی"],["neologism","واژه‌سازی نو"],["idiolect","سبک فردی گفتار"],["cadence","آهنگ کلام"],["euphony","خوش‌آهنگی"],["register shift","تغییر سطح زبانی"]]],
      ["ترکیب‌های اصطلاحی", [["to no avail","بی‌نتیجه"],["by dint of","به‌واسطه"],["in the wake of","در پیِ"],["at odds with","در تضاد با"],["for all intents and purposes","عملاً"],["to the detriment of","به زیانِ"]]],
      ["متون حقوقی تخصصی", [["jurisprudence","فلسفه حقوق"],["precedent","رویه قضایی"],["indemnify","غرامت دادن"],["notwithstanding","علی‌رغم"],["hereinafter","از این پس"],["in perpetuity","برای همیشه"]]],
      ["زبان علمی دقیق", [["stochastic","تصادفی"],["isomorphic","هم‌ریخت"],["nontrivial","غیربدیهی"],["parsimonious","کمینه‌گرا"],["causality","علیت"],["epistemic","معرفت‌شناختی"]]],
      ["ترجمه مفهومی", [["untranslatable","ترجمه‌ناپذیر"],["equivalence","هم‌ارزی"],["domestication","بومی‌سازی ترجمه"],["foreignization","بیگانه‌سازی ترجمه"],["register","سبک زبانی"],["semantic loss","از‌دست‌رفتن معنا"]]],
      ["گفتمان و قدرت", [["hegemony","هژمونی"],["marginal discourse","گفتمان حاشیه‌ای"],["legitimacy","مشروعیت"],["rhetorical device","آرایه بلاغی"],["ideological","ایدئولوژیک"],["discursive","گفتمانی"]]],
      ["ظرافت‌های فرهنگی", [["zeitgeist","روح زمانه"],["schadenfreude","لذت از بدبیاری دیگران"],["déjà vu","آشنایی‌پنداری"],["propriety","نزاکت"],["tacit","ضمنی و ناگفته"],["idiosyncratic","ویژه و نامتعارف"]]],
      ["بیان شفاهی بداهه", [["impromptu","بداهه"],["extemporaneous","فی‌البداهه"],["articulate","شیوا بیان کردن"],["circumlocution","حاشیه‌گویی"],["eloquent","فصیح"],["composure","خونسردی"]]],
      ["نقد و تفسیر ادبی", [["intertextuality","بینامتنیت"],["unreliable narrator","راوی ناموثق"],["metonymy","مجاز مرسل"],["synecdoche","مجاز جزء و کل"],["enjambment","ادامه نحوی در سطر بعد"],["polyphonic","چندصدایی"]]],
      ["معنا و منطق", [["fallacy","مغالطه"],["tautology","تکرار بدیهی"],["paradox","تناقض‌نما"],["deduction","قیاس استنتاجی"],["induction","استقرا"],["abduction","استنتاج بهترین تبیین"]]],
["متون ادبی دشوار", [["obfuscation","مبهم‌سازی"],["palimpsest","متن لایه‌لایه"],["ekphrasis","توصیف ادبی اثر هنری"],["anagnorisis","لحظه بازشناسی"],["bathos","سقوط ناگهانی از والا به پیش‌پاافتاده"],["verisimilitude","واقع‌نمایی"]]],
      ["بازی‌های زبانی", [["portmanteau","واژه آمیخته"],["spoonerism","جابه‌جایی آوایی آغاز واژه‌ها"],["malapropism","کاربرد واژه مشابهِ نادرست"],["antanaclasis","تکرار واژه با دو معنی"],["paronomasia","جناس"],["neologism","واژه نو"]]],
      ["ترجمه مفهومی", [["transcreation","آفرینش خلاق در ترجمه"],["untranslatability","ترجمه‌ناپذیری"],["compensation","جبران ترجمه‌ای"],["calque","گرته‌برداری"],["semantic shift","تغییر معنایی"],["pragmatic equivalence","هم‌ارزی کاربردشناختی"]]],
      ["گفتمان و تحلیل قدرت", [["interpellation","خطاب ایدئولوژیک"],["hegemony","هژمونی"],["performativity","اجرایی‌بودن زبان"],["othering","دیگری‌سازی"],["reification","شیءانگاری"],["genealogy","تبارشناسی"]]],
      ["زبان حقوقی و علمی", [["notwithstanding","با وجود این"],["heretofore","تا پیش از این"],["ipso facto","به حکم خود واقعیت"],["prima facie","در نگاه نخست"],["ceteris paribus","با فرض ثبات سایر شرایط"],["mutatis mutandis","با اعمال تغییرات لازم"]]],
      ["سبک‌شناسی و تقلید", [["idiolect","سبک فردی گفتار"],["register shift","تغییر سطح زبان"],["foregrounding","برجسته‌سازی"],["defamiliarization","آشنایی‌زدایی"],["cadential pattern","الگوی آهنگ پایانی"],["stylistic markedness","نشان‌داری سبکی"]]],
      ["استدلال چندلایه", [["abductive inference","استدلال بهترین تبیین"],["epistemic warrant","پشتوانه معرفتی"],["modal qualification","قید وجهی"],["undercutting defeater","عامل تضعیف‌کننده استدلال"],["dialectical tension","تنش دیالکتیکی"],["inferential gap","خلأ استنتاجی"]]],
      ["طنز فرهنگی و کنایه", [["paraprosdokian","پایان غیرمنتظره جمله"],["litotes","کم‌گویی تأکیدی"],["bathos","افت بلاغی"],["sardonic","نیش‌دار"],["wry","طنز تلخ و زیرکانه"],["mock-heroic","حماسی‌نمای طنزآمیز"]]],
      ["سخنرانی و مناظره بداهه", [["extemporize","بداهه‌گویی کردن"],["rebuttal","پاسخ نقضی"],["concede a point","پذیرفتن یک نکته"],["qualify a claim","مقید کردن ادعا"],["steelman","قوی‌ترین صورت استدلال مخالف"],["oratorical cadence","آهنگ خطابی"]]],
      ["ظرافت‌های فرهنگی و معنایی", [["liminal","آستانه‌ای"],["numinous","آکنده از امر قدسی"],["ineffable","بیان‌ناپذیر"],["incommensurable","قیاس‌ناپذیر"],["aporia","بن‌بست فکری"],["equanimity","آرامش و تعادل ذهنی"]]]
    ]
  };
  Object.entries(LEVEL_TOPIC_EXPANSIONS).forEach(([level, topics]) => {
    const target = LEVEL_TOPICS[level];
    if (target) target.push(...topics);
  });

  function buildLessonExample(level, topic, word) {
    const examples = {
      A0: `I can say “${word}” in English.`,
      A1: `I use “${word}” when I talk about ${topic}.`,
      A2: `I learned how to use “${word}” in a conversation about ${topic}.`,
      B1: `In everyday conversations about ${topic}, I sometimes use “${word}”.`,
      B2: `When discussing ${topic}, it is useful to understand how “${word}” is used.`,
      C1: `A nuanced understanding of “${word}” helps speakers discuss ${topic} precisely.`,
      C2: `The precise use of “${word}” can subtly shape an argument about ${topic}.`
    };
    return examples[level] || examples.A0;
  }

  function buildLessonExampleFa(level, topic, wordFa) {
    const examples = {
      A0: `می‌توانم واژه «${wordFa}» را به انگلیسی بگویم.`,
      A1: `وقتی درباره «${topic}» صحبت می‌کنم، از «${wordFa}» استفاده می‌کنم.`,
      A2: `یاد گرفتم در گفت‌وگویی درباره «${topic}» چگونه از «${wordFa}» استفاده کنم.`,
      B1: `در مکالمه‌های روزمره درباره «${topic}»، گاهی از «${wordFa}» استفاده می‌کنم.`,
      B2: `برای بحث درباره «${topic}»، دانستن کاربرد دقیق «${wordFa}» مفید است.`,
      C1: `درک ظرافت کاربرد «${wordFa}» به بیان دقیق‌تر موضوع «${topic}» کمک می‌کند.`,
      C2: `کاربرد دقیق «${wordFa}» می‌تواند ظرافت استدلال درباره «${topic}» را تغییر دهد.`
    };
    return examples[level] || examples.A0;
  }

  function buildLessonTeachingNote(level, topic) {
    const notes = {
      A0: `در این درس با واژه‌های پایه «${topic}» آشنا می‌شوی. اول معنی فارسی را یاد بگیر، بعد تلفظ انگلیسی را گوش بده و هر واژه را با صدای بلند تکرار کن.`,
      A1: `در این درس واژه‌های «${topic}» را در جمله‌های کوتاه به کار می‌بری. به ترتیب کلمات و کاربرد فعل‌ها دقت کن و نمونه‌ها را با اطلاعات خودت تغییر بده.`,
      A2: `در این درس زبان کاربردی «${topic}» را برای موقعیت‌های واقعی تمرین می‌کنی. به تفاوت زمان‌ها، عبارت‌های طبیعی و پیوند جمله‌ها توجه کن.`,
      B1: `در این درس درباره «${topic}» نظر و تجربه بیان می‌کنی. برای توضیح دلیل، نتیجه و مثال از جمله‌های کامل و پیونددهنده‌های مناسب استفاده کن.`,
      B2: `در این درس زبان دقیق‌تر «${topic}» را می‌آموزی. تفاوت لحن رسمی و غیررسمی، دقت واژگانی و ساختار استدلال را هنگام پاسخ‌گویی رعایت کن.`,
      C1: `در این درس مفاهیم تخصصی «${topic}» را با توجه به بافت، لحن و دلالت ضمنی بررسی می‌کنی. هدف، انتخاب واژه دقیق و ساختن توضیح منسجم و ظریف است.`,
      C2: `در این درس ظرافت‌های پیشرفته «${topic}» را تحلیل می‌کنی. به بار معنایی، سبک، پیش‌فرض‌ها و پیامدهای ضمنی انتخاب واژه توجه کن و از آن در استدلال مستقل بهره ببر.`
    };
    return notes[level] || notes.A0;
  }

  LEVEL_ORDER.forEach((level) => {
    const topics = LEVEL_TOPICS[level];
    if (!topics) return;
    const lessons = topics.map(([topic, entries], index) => ({
      id: `gen_${level.toLowerCase()}_${index + 1}`,
      titleFa: topic,
      objectiveFa: `یادگیری ${entries.length} واژه و عبارت درباره «${topic}»، کاربرد در جمله، شنیدار و مکالمه`,
      minutes: 12,
      xpReward: 45,
      teachNoteFa: buildLessonTeachingNote(level, topic),
      newWords: entries.map(([en, fa], wordIndex) => ({
        id: `w_${level.toLowerCase()}_${index + 1}_${wordIndex + 1}`,
        en, fa, phonetic: "",
        exEn: buildLessonExample(level, topic, en),
        exFa: buildLessonExampleFa(level, topic, fa)
      })),
      exercises: []
    }));
    CURRICULUM_UNITS.push({
      id: `generated_${level.toLowerCase()}`,
      level,
      levelTitle: LEVEL_LABELS[level],
      titleFa: `دوره کامل ${LEVEL_LABELS[level]}`,
      descFa: `${lessons.length} درس موضوعی با واژگان، جمله‌سازی، شنیدار، گفتار و تمرین نوشتاری سطح ${level}`,
      lessons
    });
  });

  function getNextLevel(level) {
    const index = LEVEL_ORDER.indexOf(level);
    return index >= 0 && index < LEVEL_ORDER.length - 1 ? LEVEL_ORDER[index + 1] : null;
  }

  function getWordEmoji(word) {
    const key = String(word || "").toLowerCase();
    const icons = {
      hello:"👋", goodbye:"👋", thank:"🙏", please:"🙋", book:"📚", pen:"🖊️",
      apple:"🍎", bread:"🍞", milk:"🥛", water:"💧", egg:"🥚", rice:"🍚",
      mother:"👩", father:"👨", sister:"👧", brother:"👦", family:"👨‍👩‍👧‍👦",
      teacher:"🧑‍🏫", student:"🎒", school:"🏫", chair:"🪑", desk:"🪑",
      red:"🔴", blue:"🔵", green:"🟢", one:"1️⃣", two:"2️⃣", three:"3️⃣",
      home:"🏠", room:"🛏️", door:"🚪", window:"🪟", kitchen:"🍳",
      passport:"🛂", luggage:"🧳", reservation:"📅", ticket:"🎫", menu:"📋",
      doctor:"🩺", hospital:"🏥", medicine:"💊", exercise:"🏃", weather:"🌦️",
      forest:"🌲", coast:"🏖️", traffic:"🚦", career:"💼", colleague:"🤝",
      deadline:"⏰", salary:"💵", research:"🔬", degree:"🎓", device:"📱",
      privacy:"🔒", algorithm:"🧮", database:"🗄️", innovation:"💡",
      investment:"📈", strategy:"♟️", policy:"📜", biodiversity:"🦋",
      hypothesis:"🧪", methodology:"📊", evidence:"🔎", ambiguity:"❔",
      autonomy:"🧭", integrity:"⚖️", eloquence:"🗣️", resilience:"🌱",
      paradigm:"🧠", discourse:"💬", ubiquitous:"🌍", ephemeral:"🍃"
    };
    return icons[key] || "📘";
  }

  function getWordImagePosition(word) {
    const key = String(word || "").toLowerCase().trim();
    const positions = {
      apple:"0% 0%", bread:"33.333% 0%", milk:"66.667% 0%", water:"100% 0%",
      cat:"0% 33.333%", dog:"33.333% 33.333%", bird:"66.667% 33.333%", fish:"100% 33.333%",
      bag:"0% 66.667%", backpack:"0% 66.667%", pencil:"33.333% 66.667%", pen:"33.333% 66.667%",
      book:"66.667% 66.667%", chair:"100% 66.667%",
      home:"0% 100%", house:"0% 100%", door:"33.333% 100%", tree:"66.667% 100%", sun:"100% 100%"
    };
    return positions[key] || "";
  }

  function buildLessonStory(level, topic, word) {
    const stories = {
      A0: "Mina sees “" + word + "”. She says the word aloud and smiles.\n\nWhat does “" + word + "” mean?",
      A1: "Mina is learning about " + topic + ". She writes “" + word + "” in her notebook and practises it with a friend.\n\nWhat does “" + word + "” mean?",
      A2: "During a conversation about " + topic + ", Mina uses “" + word + "”. Her friend asks what it means, so Mina explains it.\n\nWhat does “" + word + "” mean?",
      B1: "While preparing a short talk about " + topic + ", Mina chooses “" + word + "” to express her point clearly and supports it with an example.\n\nWhat does “" + word + "” mean?",
      B2: "In a discussion about " + topic + ", Mina uses “" + word + "” precisely. The choice helps her distinguish her argument from a less accurate interpretation.\n\nWhat does “" + word + "” mean?",
      C1: "In her analysis of " + topic + ", Mina examines the implications of “" + word + "” and explains how its register shapes the reader’s interpretation.\n\nWhat does “" + word + "” mean?",
      C2: "While scrutinising a complex argument about " + topic + ", Mina considers the semantic force of “" + word + "” and how its contextual nuance qualifies the author’s claim.\n\nWhat does “" + word + "” mean?"
    };
    return stories[level] || stories.A0;
  }

  function expandLessonPractice() {
    const grammarByLevel = {"A0":[{"prompt":"I ___ ready.","answer":"am","options":["am","is","are","be"],"tip":"برای فاعل I از am استفاده می‌کنیم."},{"prompt":"This ___ a book.","answer":"is","options":["is","are","am","be"],"tip":"برای یک چیز مفرد از This is استفاده می‌کنیم."},{"prompt":"They ___ my friends.","answer":"are","options":["am","is","are","be"],"tip":"برای ضمیر جمع They از are استفاده می‌شود."},{"prompt":"I have ___ apple.","answer":"an","options":["a","an","the","is"],"tip":"پیش از صدای واکه در اسم مفرد از an استفاده می‌کنیم."},{"prompt":"One cat, two ___.","answer":"cats","options":["cat","cats","cates","cat's"],"tip":"برای جمع بستن بیشتر اسم‌های ساده به آن‌ها s اضافه می‌کنیم."},{"prompt":"The ball is ___ the box.","answer":"in","options":["in","are","am","to"],"tip":"حرف اضافه in به معنی داخل است."}],"A1":[{"prompt":"She ___ to work every day.","answer":"goes","options":["goes","go","going","went"],"tip":"در حال ساده برای he / she / it معمولاً به فعل s یا es اضافه می‌شود."},{"prompt":"They ___ watching TV now.","answer":"are","options":["is","am","are","be"],"tip":"حال استمراری با am / is / are و فعل ing ساخته می‌شود."},{"prompt":"___ you like coffee?","answer":"Do","options":["Do","Does","Are","Is"],"tip":"برای سؤال حال ساده با you از Do استفاده می‌کنیم."},{"prompt":"There ___ some milk in the fridge.","answer":"is","options":["is","are","be","am"],"tip":"Milk غیرقابل‌شمارش است؛ بنابراین There is به کار می‌رود."},{"prompt":"This bag is ___ than that one.","answer":"cheaper","options":["cheap","cheaper","cheapest","more cheap"],"tip":"برای مقایسه دو چیز از صفت تفضیلی استفاده می‌کنیم."},{"prompt":"I ___ swim, but I can't dive.","answer":"can","options":["can","must to","am","does"],"tip":"بعد از can فعل به شکل ساده می‌آید."}],"A2":[{"prompt":"We ___ to Paris last year.","answer":"went","options":["go","went","have gone","going"],"tip":"برای زمان مشخص و تمام‌شده در گذشته از گذشته ساده استفاده می‌کنیم."},{"prompt":"I was cooking when he ___.","answer":"arrived","options":["arrives","arrived","was arrive","has arrived"],"tip":"عمل کوتاه گذشته ساده می‌تواند عمل در حال انجام را قطع کند."},{"prompt":"Have you ever ___ sushi?","answer":"tried","options":["try","tried","trying","tries"],"tip":"حال کامل با have / has و قسمت سوم فعل ساخته می‌شود."},{"prompt":"I have lived here ___ 2020.","answer":"since","options":["since","for","during","from"],"tip":"برای نقطه شروع زمان از since و برای مدت از for استفاده می‌کنیم."},{"prompt":"If it rains, we ___ at home.","answer":"will stay","options":["stay","stayed","will stay","would stayed"],"tip":"شرطی نوع اول: If + حال ساده، will + فعل ساده."},{"prompt":"The room is ___ small to fit us.","answer":"too","options":["too","enough","very much","so that"],"tip":"ساختار too + صفت برای بیان بیش از حد بودن به کار می‌رود."}],"B1":[{"prompt":"I ___ this film before.","answer":"have seen","options":["saw","have seen","am seeing","see"],"tip":"برای تجربه تا زمان حال از حال کامل استفاده می‌کنیم."},{"prompt":"If I ___ more time, I'd travel.","answer":"had","options":["have","had","will have","having"],"tip":"شرطی نوع دوم: If + گذشته ساده، would + فعل."},{"prompt":"She said she ___ tired.","answer":"was","options":["is","was","has","will"],"tip":"در نقل‌قول غیرمستقیم معمولاً زمان فعل یک مرحله به گذشته برمی‌گردد."},{"prompt":"The bridge ___ in 1990.","answer":"was built","options":["built","was built","has build","is building"],"tip":"مجهول گذشته با was / were و قسمت سوم فعل ساخته می‌شود."},{"prompt":"You ___ have told me earlier.","answer":"should","options":["should","can","might to","mustn't"],"tip":"should have + قسمت سوم فعل برای پشیمانی یا انتقاد درباره گذشته است."},{"prompt":"By the time we arrived, they ___ left.","answer":"had","options":["have","had","were","are"],"tip":"گذشته کامل برای عملی است که پیش از عمل دیگری در گذشته رخ داده است."}],"B2":[{"prompt":"Had I known, I ___ differently.","answer":"would have acted","options":["would act","would have acted","will act","acted"],"tip":"در شرطی سوم وارونه، نتیجه با would have + قسمت سوم فعل می‌آید."},{"prompt":"Rarely ___ such dedication.","answer":"have I seen","options":["I have seen","have I seen","I saw","did I saw"],"tip":"پس از قید منفی در ابتدای جمله، وارونگی فعل کمکی و فاعل رخ می‌دهد."},{"prompt":"The proposal is believed ___ effective.","answer":"to be","options":["being","to be","be","been"],"tip":"در ساختار مجهول گزارشی از be believed + to-infinitive استفاده می‌شود."},{"prompt":"I wish I ___ more time.","answer":"had","options":["have","had","will have","would have had"],"tip":"پس از wish برای وضعیت خلاف واقع در زمان حال از گذشته ساده استفاده می‌شود."},{"prompt":"Not only ___ late, but he also forgot the documents.","answer":"did he arrive","options":["he arrived","did he arrive","arrived he","he did arrived"],"tip":"پس از Not only در ابتدای جمله، فعل کمکی پیش از فاعل می‌آید."},{"prompt":"It is essential that he ___ present.","answer":"be","options":["is","was","be","being"],"tip":"در ساختار رسمی subjunctive پس از essential that از شکل ساده فعل استفاده می‌شود."}],"C1":[{"prompt":"Were the plan to fail, we ___ revise it.","answer":"would","options":["will","would","can","have"],"tip":"در شرطی رسمی وارونه، Were ... to با would در جمله نتیجه می‌آید."},{"prompt":"The report, ___ last week, has now been published.","answer":"completed","options":["completing","completed","was complete","to complete"],"tip":"عبارت وصفی کوتاه‌شده با قسمت سوم فعل می‌تواند معنی مجهول بدهد."},{"prompt":"Not until the data arrived ___ the team realize the error.","answer":"did","options":["the team did","did","has","was"],"tip":"پس از Not until در ابتدای جمله، در جمله اصلی وارونگی رخ می‌دهد."},{"prompt":"It is vital that she ___ informed immediately.","answer":"be","options":["is","was","be","being"],"tip":"پس از vital that در کاربرد رسمی از وجه التزامی استفاده می‌شود."},{"prompt":"The findings ___ suggest a broader pattern, although evidence is limited.","answer":"may","options":["must to","may","should to","are"],"tip":"افعال وجهی میزان قطعیت و احتیاط علمی را نشان می‌دهند."},{"prompt":"The issue requires further ___.","answer":"investigation","options":["investigate","investigating it","investigation","investigated"],"tip":"در این ساختار پس از further به اسم investigation نیاز داریم."}],"C2":[{"prompt":"Little ___ the consequences of the decision.","answer":"did they anticipate","options":["they anticipated","did they anticipate","they did anticipated","have they anticipate"],"tip":"Little در ابتدای جمله معنای منفی دارد و وارونگی کمکی می‌طلبد."},{"prompt":"Had it not been for your help, we ___ failed.","answer":"would have","options":["will have","would have","had","would"],"tip":"این ساختار شرطی سوم وارونه، نتیجه خلاف واقع در گذشته را بیان می‌کند."},{"prompt":"The claim, ___ plausible, remains unsubstantiated.","answer":"though","options":["despite","though","whereas of","nevertheless"],"tip":"though می‌تواند بند امتیازی را به جمله متصل کند."},{"prompt":"So intricate ___ the argument that only specialists could follow it.","answer":"was","options":["is it","was","it was","has"],"tip":"پس از So + صفت در ابتدای جمله، فعل کمکی پیش از فاعل می‌آید."},{"prompt":"What the author ___ is a tension between freedom and duty.","answer":"implies","options":["imply","implies","implying","is imply"],"tip":"در بند اسمی What the author implies، فعل با author مفرد هماهنگ است."},{"prompt":"The evidence is far from ___.","answer":"conclusive","options":["conclusion","conclusively","conclusive","conclude"],"tip":"در این جمله پس از far from به صفت conclusive نیاز داریم."}]};
    const conversationByLevel = {
      A0: ["A: Hello!  B: ____", "Hello!", ["Hello!","Good night","Apple","Thank you"]],
      A1: ["A: How are you today?  B: ____", "I'm fine, thanks.", ["I'm fine, thanks.","At seven o'clock.","In the kitchen.","A blue bag."]],
      A2: ["A: Could I see your passport, please?  B: ____", "Here it is.", ["Here it is.","It is delicious.","I feel tired.","Turn left."]],
      B1: ["A: When is the project deadline?  B: ____", "It's Friday afternoon.", ["It's Friday afternoon.","I enjoy reading novels.","The weather is sunny.","She is my colleague."]],
      B2: ["A: How should we proceed with the proposal?  B: ____", "Let's discuss the strategy.", ["Let's discuss the strategy.","I bought a blue shirt.","The station is nearby.","I have a headache."]],
      C1: ["A: What do the findings suggest?  B: ____", "They support the original hypothesis.", ["They support the original hypothesis.","I usually have breakfast early.","The ticket costs ten euros.","Please open the window."]],
      C2: ["A: Could you clarify the implication of this claim?  B: ____", "It suggests a broader consequence.", ["It suggests a broader consequence.","I am going to the market.","The book is on the desk.","She likes green apples."]]
    };

    CURRICULUM_UNITS.forEach((unit) => unit.lessons.forEach((lesson, lessonIndex) => {
      const words = lesson.newWords || [];
      if (!words.length || lesson.exercises.some((ex) => ex.joghdExtra)) return;
      const generated = [];
      const allFa = words.map((w) => w.fa);
      const allEn = words.map((w) => w.en);
      if (lesson.exercises.length < 20) {
        words.forEach((word) => {
          const faOptions = [word.fa, ...allFa.filter((v) => v !== word.fa)].slice(0, 4);
          const enOptions = [word.en, ...allEn.filter((v) => v !== word.en)].slice(0, 4);
          const originalSentence = word.exEn || `We learned the word ${word.en} today.`;
          const sentenceIndex = originalSentence.toLowerCase().indexOf(word.en.toLowerCase());
          const sentence = sentenceIndex >= 0
            ? originalSentence.slice(0, sentenceIndex) + "_____" + originalSentence.slice(sentenceIndex + word.en.length)
            : originalSentence;
          generated.push(
            { type:"MULTIPLE_CHOICE", wordId:word.id, instruction:"معنی درست این واژه را انتخاب کن", prompt:word.en, emoji:getWordEmoji(word.en), audioText:word.en, options:faOptions, answer:word.fa, explanation:`«${word.en}» یعنی «${word.fa}».` },
            { type:"MULTIPLE_CHOICE", wordId:word.id, instruction:"معادل انگلیسی معنی فارسی را پیدا کن", prompt:word.fa, options:enOptions, answer:word.en, explanation:`معادل انگلیسی «${word.fa}» عبارت «${word.en}» است.` },
            { type:"LISTENING_CHOICE", wordId:word.id, instruction:"به تلفظ گوش بده و واژه درست را انتخاب کن", prompt:"به تلفظ گوش بده", emoji:"🎧", audioText:word.en, options:enOptions, answer:word.en, explanation:`صدای پخش‌شده مربوط به «${word.en}» است.` },
            { type:"FILL_IN_BLANK", wordId:word.id, instruction:"جای خالی جمله را کامل کن", prompt:sentence, options:enOptions, answer:word.en, explanation:`جمله کامل: ${originalSentence}` }
          );
        });
      }

      // Visual vocabulary: a picture cue for every new word.
      words.forEach((word) => {
        generated.push({
          type:"PICTURE_CHOICE", joghdExtra:true, wordId:word.id,
          instruction:"به تصویر نگاه کن و واژه درست را انتخاب کن",
          prompt:word.fa, emoji:getWordEmoji(word.en), imagePosition:getWordImagePosition(word.en), options:[word.en,...allEn.filter((v)=>v!==word.en)].slice(0,4),
          answer:word.en, explanation:`این تصویر به واژه ${word.en} اشاره می‌کند؛ یعنی ${word.fa}.`
        });
      });

      const matchWords = words.slice(0,6);
      generated.push({
        type:"WORD_MATCHING", joghdExtra:true, instruction:"هر واژه انگلیسی را به معنی فارسی درست وصل کن",
        pairs:matchWords.map((w)=>[w.en,w.fa]), explanation:"آفرین! همه واژه‌ها را با معنی درستشان تطبیق دادی."
      });

      const first = words[0];
      const second = words[Math.min(1,words.length-1)];
      [first,second].forEach((word,idx)=>{
        const sentence = word.exEn || `We learned the word ${word.en} today.`;
        const bank = sentence.split(/\s+/).sort(()=>Math.random()-0.5);
        generated.push({
          type:idx===0?"TRANSLATION_BUILD":"SENTENCE_ORDER", joghdExtra:true, wordId:word.id,
          instruction:idx===0?"جمله انگلیسی متناظر با معنی فارسی را بساز":"کلمات را به ترتیب درست بچین",
          prompt:word.exFa || `واژه ${word.fa} را در یک جمله به‌کار ببر.`,
          bank, answer:sentence, explanation:`جمله درست: ${sentence}`
        });
      });

      const speakWord = words[Math.min(2,words.length-1)];
      const targetSpeech = speakWord.exEn || `We learned the word ${speakWord.en} today.`;
      generated.push({
        type:"PRONUNCIATION_SPEAK", joghdExtra:true, wordId:speakWord.id,
        instruction:"جمله انگلیسی را با صدای بلند بخوان",
        prompt:targetSpeech, targetSpeech, answer:targetSpeech, emoji:"🎤",
        explanation:"تلفظت را با جمله نمونه مقایسه کن و دوباره با دقت تکرار کن."
      });

      const storyWord = words[Math.min(3,words.length-1)];
      const story = buildLessonStory(unit.level, lesson.titleFa, storyWord.en);
      generated.push({
        type:"STORY_COMPREHENSION", joghdExtra:true, wordId:storyWord.id,
        instruction:"داستان کوتاه را بخوان یا گوش بده و به پرسش پاسخ بده",
        prompt:story, audioText:story, emoji:"📖",
        options:[storyWord.fa,...allFa.filter((v)=>v!==storyWord.fa)].slice(0,4),
        answer:storyWord.fa, explanation:`واژه کلیدی داستان “${storyWord.en}” به معنی «${storyWord.fa}» است.`
      });

      const grammarSet = grammarByLevel[unit.level] || grammarByLevel.A0;
      const grammar = grammarSet[lessonIndex % grammarSet.length];
      generated.push({
        type:"GRAMMAR_CHOICE", joghdExtra:true, instruction:"نکته گرامری این سطح را تمرین کن",
        prompt:grammar.prompt, options:grammar.options, answer:grammar.answer,
        grammarTip:grammar.tip, explanation:`پاسخ درست: ${grammar.answer}. ${grammar.tip}`
      });

      [first, second].forEach((word, idx) => {
        generated.push({
          type:"TEXT_INPUT", joghdExtra:true, wordId:word.id,
          instruction:idx===0?"معادل انگلیسی را خودت تایپ کن":"جمله انگلیسی را بدون کمک کلمات بنویس",
          prompt:idx===0?word.fa:(word.exFa || `با واژه ${word.fa} جمله بساز.`),
          answer:idx===0?word.en:(word.exEn || `We learned the word ${word.en} today.`),
          explanation:idx===0?`املای درست: ${word.en}`:`جمله نمونه: ${word.exEn || `We learned the word ${word.en} today.`}`
        });
      });

      const conversation = conversationByLevel[unit.level] || conversationByLevel.A0;
      const topicAnswers = {
        A0: "I am learning “" + first.en + "”.",
        A1: "I use “" + first.en + "” in this situation.",
        A2: "I would use “" + first.en + "” in this context.",
        B1: "“" + first.en + "” expresses the idea clearly.",
        B2: "The term “" + first.en + "” captures the point more precisely.",
        C1: "The term “" + first.en + "” conveys a more nuanced meaning here.",
        C2: "“" + first.en + "” is the most precise term in this context."
      };
      const topicAnswer = topicAnswers[unit.level] || topicAnswers.A0;
      const topicPrompt = "A: Which expression could you use when discussing " + lesson.titleFa + "? B: ____";
      const topicOptions = [topicAnswer, ...conversation[2].filter((option) => option !== topicAnswer)].slice(0, 4);
      generated.push({
        type:"CONVERSATION", joghdExtra:true, instruction:"پاسخ طبیعی و متناسب با موضوع را انتخاب کن",
        prompt:topicPrompt, options:topicOptions, answer:topicAnswer,
        emoji:"💬", audioText:topicPrompt.replace("A:","").replace("B:",""),
        explanation:"پاسخ مناسب: " + topicAnswer
      });

      lesson.exercises.push(...generated);
      lesson.minutes = Math.max(lesson.minutes || 4, Math.ceil(lesson.exercises.length * 0.45));
    }));
  }

  expandLessonPractice();

  function getAllLessonsFlat() {
    return CURRICULUM_UNITS.flatMap((u) => u.lessons);
  }

  function getSelectedCurriculumLevel(level = "A0") {
    return LEVEL_ORDER.includes(level) ? level : "A0";
  }

  function getSelectedUnits(level = state.selectedLevel || "A0") {
    const track = getSelectedCurriculumLevel(level);
    return CURRICULUM_UNITS.filter((unit) => unit.level === track);
  }

  function getSelectedLessons(level = state.selectedLevel || "A0") {
    return getSelectedUnits(level).flatMap((unit) => unit.lessons);
  }

  function unlockSelectedStartingLesson(level = state.selectedLevel || "A0") {
    const first = getSelectedLessons(level)[0];
    if (!first) return;
    const prev = state.lessonProgress[first.id] || {};
    state.lessonProgress[first.id] = { unlocked: true, completed: Boolean(prev.completed), bestAccuracy: Number(prev.bestAccuracy || 0) };
  }

  function createDefaultState() {
    const allLessons = getAllLessonsFlat();
    const lessonProgress = {};
    allLessons.forEach((lesson, index) => {
      lessonProgress[lesson.id] = {
        unlocked: index === 0,
        completed: false,
        bestAccuracy: 0
      };
    });

    return {
      onboardingCompleted: false,
      nickname: "",
      learningPurpose: "conversation",
      levelExamPassed: false,
      levelExamsPassed: {},
      selectedLevel: "A0",
      dailyGoalMinutes: 10,
      xp: 0,
      streak: 0,
      bestStreak: 0,
      lastStudyDate: "",
      hearts: 5,
      lastHeartLostAt: 0,
      lessonProgress,
      vocabulary: [],
      achievements: [
        { id: "ach_first_lesson", title: "اولین درس", desc: "اولین درس خود را کامل کنید", target: 1, current: 0, unlocked: false },
        { id: "ach_100_xp", title: "۱۰۰ امتیاز", desc: "به ۱۰۰ امتیاز XP برسید", target: 100, current: 0, unlocked: false },
        { id: "ach_3_streak", title: "سه روز یادگیری", desc: "۳ روز متوالی تمرین کنید", target: 3, current: 0, unlocked: false },
        { id: "ach_7_streak", title: "یک هفته استمرار", desc: "۷ روز متوالی تمرین کنید", target: 7, current: 0, unlocked: false }
      ],
      dailyHistory: {},
      settings: {
        sound: true,
        haptics: true,
        reminder: true
      }
    };
  }

  function loadState() {
    const raw = safeGetItem(STORAGE_KEY);
    const base = createDefaultState();
    if (!raw) return base;
    try {
      const parsed = JSON.parse(raw);
      const mergedLessons = { ...base.lessonProgress, ...(parsed.lessonProgress || {}) };
      if (getAllLessonsFlat()[0]) {
        mergedLessons[getAllLessonsFlat()[0].id] = {
          unlocked: true,
          completed: Boolean(mergedLessons[getAllLessonsFlat()[0].id]?.completed),
          bestAccuracy: Number(mergedLessons[getAllLessonsFlat()[0].id]?.bestAccuracy || 0)
        };
      }
      return {
        ...base,
        ...parsed,
        levelExamsPassed: { ...(parsed.levelExamPassed ? { A0: true } : {}), ...(parsed.levelExamsPassed || {}) },
        lessonProgress: mergedLessons,
        vocabulary: Array.isArray(parsed.vocabulary) ? parsed.vocabulary : [],
        achievements: Array.isArray(parsed.achievements) && parsed.achievements.length > 0 ? parsed.achievements : base.achievements,
        dailyHistory: parsed.dailyHistory && typeof parsed.dailyHistory === "object" ? parsed.dailyHistory : {},
        settings: { ...base.settings, ...(parsed.settings || {}) }
      };
    } catch (_) {
      return base;
    }
  }

  let state = loadState();
  unlockSelectedStartingLesson();

  function persistState() {
    syncHeartRecovery();
    safeSetItem(STORAGE_KEY, JSON.stringify(state));
  }

  const HEART_RECOVERY_MS = 30 * 60 * 1000;
  function syncHeartRecovery() {
    if (state.hearts >= 5 || !state.lastHeartLostAt) return;
    const elapsed = Date.now() - state.lastHeartLostAt;
    const recovered = Math.floor(elapsed / HEART_RECOVERY_MS);
    if (recovered > 0) {
      const nextHearts = Math.min(5, state.hearts + recovered);
      state.hearts = nextHearts;
      state.lastHeartLostAt = nextHearts >= 5 ? 0 : state.lastHeartLostAt + recovered * HEART_RECOVERY_MS;
    }
  }

  async function speakText(text, slow = false) {
    if (!state.settings.sound) {
      showToast("صدای برنامه خاموش است؛ از تنظیمات، گزینه «صدا و تلفظ» را روشن کنید.");
      return;
    }
    if (Capacitor.isNativePlatform()) {
      try {
        await TextToSpeech.stop();
        await TextToSpeech.speak({ text: String(text || ""), lang: "en-US", rate: slow ? 0.6 : 0.95, pitch: 1.0, volume: 1.0 });
        showToast(slow ? "پخش آهسته تلفظ" : "در حال پخش تلفظ");
        return;
      } catch (_) {
        showToast("موتور گفتار اندروید آماده نیست؛ زبان انگلیسی گفتار را در تنظیمات گوشی نصب کنید.");
        return;
      }
    }
    try {
      if ("speechSynthesis" in window && typeof SpeechSynthesisUtterance !== "undefined") {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(String(text || ""));
        utter.lang = "en-US";
        utter.rate = slow ? 0.6 : 0.95;
        window.speechSynthesis.speak(utter);
        showToast(slow ? "پخش آهسته تلفظ" : "در حال پخش تلفظ");
        return;
      }
    } catch (_) {}
    showToast("پخش صوت در این مرورگر پشتیبانی نمی‌شود.");
  }

  function triggerHaptic() {
    if (!state.settings.haptics) return;
    try {
      if (navigator && typeof navigator.vibrate === "function") {
        navigator.vibrate(25);
      }
    } catch (_) {}
  }

  let toastTimer = null;
  let currentToast = "";
  function showToast(msg) {
    currentToast = msg;
    renderApp();
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      currentToast = "";
      renderApp();
    }, 2600);
  }

  let activeTab = "home";
  let onboardingStep = 1;
  let tempLevel = "A0";
  let tempGoal = 10;
  let tempName = "";
  let tempPurpose = "conversation";
  let activeExam = false;
  let examLevel = "A0";
  let promotionLevel = null;
  let examQuestions = [];
  let examIndex = 0;
  let examCorrect = 0;
  let examSelected = null;
  let examChecked = false;
  let examLastCorrect = false;
  let examResult = null;
  let promotionResult = false;

  let activeLessonId = null;
  let lessonPhase = "intro";
  let exIndex = 0;
  let correctCount = 0;
  let selectedOption = null;
  let builtTokens = [];
  let selectedLeftMatch = null;
  let matchedPairsSet = [];
  let speechOutput = "";
  let typedAnswer = "";
  let speechNotice = "";
  let checkedAnswer = false;
  let lastAnswerCorrect = false;
  let reviewTab = "all";
  let reviewPracticeMode = false;
  let reviewPracticeQuestions = [];
  let reviewPracticeIndex = 0;
  let reviewPracticeSelected = null;
  let reviewPracticeChecked = false;
  let reviewPracticeCorrect = 0;
  let reviewPracticeFinished = false;
  let showResetConfirm = false;
  let backupPreviewText = "";

  function owlSvg(mood = "WELCOME", size = 110) {
    const bodyFill = mood === "SLEEPING" ? "#7D968E" : "#20A66A";
    const bodyStroke = mood === "SLEEPING" ? "#5A7069" : "#123D32";
    return `
      <svg class="owl-float" width="${size}" height="${size}" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="جغد">
        <ellipse cx="60" cy="111" rx="28" ry="6" fill="rgba(36,55,70,0.14)" />
        <path d="M32 34L22 14L44 24Z" fill="${bodyStroke}" />
        <path d="M88 34L98 14L76 24Z" fill="${bodyStroke}" />
        <ellipse cx="20" cy="66" rx="10" ry="18" fill="${bodyStroke}" />
        <ellipse cx="100" cy="66" rx="10" ry="18" fill="${bodyStroke}" />
        <rect x="24" y="22" width="72" height="82" rx="36" fill="${bodyFill}" stroke="${bodyStroke}" stroke-width="3" />
        <ellipse cx="60" cy="76" rx="24" ry="20" fill="#FFF5DF" />
        <circle cx="45" cy="48" r="15" fill="#FFF5DF" />
        <circle cx="75" cy="48" r="15" fill="#FFF5DF" />
        ${
          mood === "SLEEPING"
            ? `<path d="M38 48H52M68 48H82" stroke="#243746" stroke-width="3.5" stroke-linecap="round" />`
            : `
              <circle cx="45" cy="48" r="10" fill="#FFAA45" />
              <circle cx="75" cy="48" r="10" fill="#FFAA45" />
              <circle cx="45" cy="48" r="5.5" fill="#243746" />
              <circle cx="75" cy="48" r="5.5" fill="#243746" />
              <circle cx="42" cy="45" r="2.2" fill="#FFFFFF" />
              <circle cx="72" cy="45" r="2.2" fill="#FFFFFF" />
            `
        }
        <path d="M54 55H66L60 65Z" fill="#D9841E" />
        <rect x="41" y="101" width="12" height="6" rx="3" fill="#FFAA45" />
        <rect x="67" y="101" width="12" height="6" rx="3" fill="#FFAA45" />
        ${
          mood === "BOOK"
            ? `<rect x="36" y="68" width="48" height="24" rx="5" fill="#123D32" />
               <rect x="40" y="71" width="40" height="18" rx="3" fill="#FFFFFF" />`
            : ""
        }
      </svg>
    `;
  }

  function renderTopStatusBar() {
    syncHeartRecovery();
    return `
      <div class="status-header">
        <div class="status-pill">🔥 <span>${state.streak} روز</span></div>
        <div class="status-pill">⚡ <span>${state.xp} XP</span></div>
        <div class="status-pill">❤️ <span>${state.hearts} / 5</span></div>
      </div>
    `;
  }

  function renderBottomNav() {
    const items = [
      { id: "home", label: "خانه", icon: "🏠" },
      { id: "path", label: "مسیر یادگیری", icon: "🗺️" },
      { id: "review", label: "مرور", icon: "📚" },
      { id: "league", label: "لیگ", icon: "🏆" },
      { id: "profile", label: "پروفایل", icon: "👤" }
    ];
    return `
      <nav class="bottom-nav" aria-label="ناوبری اصلی">
        ${items
          .map(
            (it) => `
            <button class="nav-item ${activeTab === it.id ? "active" : ""}" data-nav="${it.id}">
              <span style="font-size:18px;">${it.icon}</span>
              <span>${it.label}</span>
            </button>
          `
          )
          .join("")}
      </nav>
    `;
  }

  function renderOnboarding() {
    const levels = [
      { code: "A0", title: "کاملاً مبتدی", sub: "شروع از الفبا و صفر" },
      { code: "A1", title: "مبتدی", sub: "عبارت‌ها و جمله‌های ساده" },
      { code: "A2", title: "پایه رو به متوسط", sub: "مکالمه‌های روزمره" },
      { code: "B1", title: "متوسط", sub: "جمله‌سازی و بیان دیدگاه" },
      { code: "B2", title: "متوسط رو به پیشرفته", sub: "متن‌ها و مکالمه‌های پیچیده‌تر" },
      { code: "C1", title: "پیشرفته", sub: "بیان روان و دقیق" },
      { code: "C2", title: "تسلط نزدیک به native", sub: "درک و کاربرد پیشرفته زبان" }
    ];
    const goals = [5, 10, 15, 20];

    let bodyHtml = "";
    if (onboardingStep === 1) {
      bodyHtml = `
        ${owlSvg("WELCOME", 145)}
        <div style="color:var(--emerald);font-weight:700;margin-top:12px;">JOGHD • جغد</div>
        <h1 style="margin:6px 0 10px;font-size:24px;">سلام! به دنیای جغد خوش اومدی!</h1>
        <p style="color:var(--muted-text);line-height:1.7;">اینجا قراره انگلیسی رو قدم به قدم یاد بگیری. هر روز باهوش‌تر!</p>
      `;
    } else if (onboardingStep === 2) {
      bodyHtml = `
        ${owlSvg("BOOK", 145)}
        <h2 style="margin:16px 0 10px;font-size:22px;">یادگیری بدون خستگی</h2>
        <p style="color:var(--muted-text);line-height:1.7;">با بازی، تمرین، شنیدن و صحبت کردن انگلیسی یاد بگیر؛ کاملاً آفلاین و بدون نیاز به ثبت‌نام.</p>
      `;
    } else if (onboardingStep === 3) {
      bodyHtml = `
        ${owlSvg("WELCOME", 145)}
        <h2 style="margin:16px 0 10px;font-size:22px;">هر روز فقط چند دقیقه!</h2>
        <p style="color:var(--muted-text);line-height:1.7;">درس‌ها رو کامل کن، امتیاز بگیر و به مراحل بالاتر برو.</p>
      `;
    } else if (onboardingStep === 4) {
      bodyHtml = `
        <h2 style="margin:0 0 14px;font-size:20px;">سطح فعلی انگلیسی‌ات را انتخاب کن</h2>
        <div style="display:flex;flex-direction:column;gap:10px;width:100%;">
          ${levels
            .map(
              (lv) => `
              <button class="option-btn ${tempLevel === lv.code ? "selected" : ""}" data-pick-level="${lv.code}">
                <div style="font-weight:700;">${lv.title}</div>
                <div style="font-size:12.5px;color:var(--muted-text);margin-top:3px;">${lv.sub}</div>
              </button>
            `
            )
            .join("")}
        </div>
      `;
    } else if (onboardingStep === 5) {
      bodyHtml = `
        <h2 style="margin:0 0 14px;font-size:20px;">هدف یادگیری روزانه‌ات چقدره؟</h2>
        <div style="display:flex;flex-direction:column;gap:10px;width:100%;">
          ${goals
            .map(
              (g) => `
              <button class="option-btn ${tempGoal === g ? "selected" : ""}" data-pick-goal="${g}">
                <strong>${g} دقیقه در روز</strong> ${g === 10 ? '<span style="color:var(--orange-dark);font-size:12px;">(پیشنهادی)</span>' : ""}
              </button>
            `
            )
            .join("")}
        </div>
      `;
    } else if (onboardingStep === 6) {
      bodyHtml = `
        ${owlSvg("WELCOME", 110)}
        <h2 style="margin:12px 0;">دوست داری چی صدات کنیم؟</h2>
        <p style="color:var(--muted-text);font-size:13px;">اسمت را وارد کن تا جغد با اسم خودت تشویقت کند.</p>
        <input id="input-onboarding-name" type="text" maxlength="32" value="${escapeHtml(tempName)}" placeholder="مثلاً سارا" style="width:100%;padding:14px;border:2px solid var(--emerald);border-radius:14px;font:inherit;text-align:center;background:white;" />
      `;
    } else if (onboardingStep === 7) {
      const purposes = [
        { id:"conversation", label:"مکالمه و زندگی روزمره", emoji:"💬" },
        { id:"travel", label:"سفر و گردشگری", emoji:"✈️" },
        { id:"work", label:"کار و پیشرفت شغلی", emoji:"💼" },
        { id:"study", label:"تحصیل و آزمون", emoji:"🎓" },
        { id:"culture", label:"فیلم، کتاب و سرگرمی", emoji:"🎬" }
      ];
      bodyHtml = `
        <h2 style="margin:0 0 14px;font-size:20px;">برای چه چیزی انگلیسی یاد می‌گیری؟</h2>
        <div style="display:flex;flex-direction:column;gap:9px;width:100%;">
          ${purposes.map((p)=>`<button class="option-btn ${tempPurpose===p.id?"selected":""}" data-pick-purpose="${p.id}">${p.emoji} ${p.label}</button>`).join("")}
        </div>
      `;
    } else {
      bodyHtml = `
        <img src="./icon.png" alt="نشان جغد" style="width:132px;height:132px;object-fit:contain;border-radius:28px;" />
        <h2 style="margin:16px 0 10px;font-size:23px;">آماده‌ای انگلیسی رو شروع کنیم؟</h2>
        <p style="color:var(--muted-text);line-height:1.7;">${tempName ? `سلام ${escapeHtml(tempName)}!` : "زبان‌آموز عزیز"} سطح انتخابی: <strong>${tempLevel}</strong> • هدف روزانه: <strong>${tempGoal} دقیقه</strong></p>
        <p style="color:var(--muted-text);font-size:13px;">هدف تو: <strong>${({conversation:"مکالمه",travel:"سفر",work:"کار",study:"تحصیل",culture:"سرگرمی"})[tempPurpose]}</strong></p>
      `;
    }

    const ctaText = onboardingStep === 1 ? "شروع کنیم" : onboardingStep === 8 ? "شروع یادگیری" : "ادامه";

    return `
      <div class="joghd-phone-frame" style="padding:22px;justify-content:space-between;">
        <div>
          <div class="progress-track">
            <div class="progress-fill" style="width:${(onboardingStep / 8) * 100}%"></div>
          </div>
          <div style="font-size:12px;color:var(--muted-text);margin-top:6px;">مرحله ${onboardingStep} از ۸</div>
        </div>
        <div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:14px 0;">
          ${bodyHtml}
        </div>
        <button class="btn-primary-3d" id="btn-onboarding-next">${ctaText}</button>
      </div>
    `;
  }

  function getNextUnlockedLesson() {
    const all = getSelectedLessons();
    return all.find((l) => {
      const p = state.lessonProgress[l.id];
      return p && p.unlocked && !p.completed;
    }) || all.find((l) => state.lessonProgress[l.id]?.unlocked) || all[0];
  }

  function renderHome() {
    const allLessons = getSelectedLessons();
    const completedCount = allLessons.filter((l) => state.lessonProgress[l.id]?.completed).length;
    const nextLesson = getNextUnlockedLesson();
    const today = getTodayIso();
    const hist = state.dailyHistory[today] || { minutes: 0, lessons: 0, correct: 0 };
    const goalRatio = Math.min(1, hist.minutes / Math.max(1, state.dailyGoalMinutes));
    const dueWords = state.vocabulary.filter((w) => (w.nextReview || 0) <= Date.now()).length;

    return `
      ${renderTopStatusBar()}
      <div class="main-content">
        <div class="joghd-card" style="display:flex;align-items:center;gap:12px;">
          <img src="./icon.png" alt="جغد" style="width:78px;height:78px;object-fit:contain;border-radius:18px;" />
          <div>
            <div style="font-size:18px;font-weight:700;">سلام ${escapeHtml(state.nickname)}!</div>
            <div style="font-size:13.5px;color:var(--muted-text);margin-top:4px;">امروز چقدر پیشرفت کردی؟ هر روز باهوش‌تر!</div>
          </div>
        </div>

        <div class="joghd-card">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <strong>هدف یادگیری امروز</strong>
            <span style="color:var(--emerald);font-weight:700;">${hist.minutes} از ${state.dailyGoalMinutes} دقیقه</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill" style="width:${goalRatio * 100}%"></div>
          </div>
        </div>

        <div class="forest-hero-card">
          <div style="font-size:12.5px;color:var(--mint);">
            سطح ${state.selectedLevel} • پیشرفت کل: ${completedCount} از ${allLessons.length} درس
          </div>
          <h2 style="margin:8px 0 6px;font-size:20px;">${nextLesson ? nextLesson.titleFa : "تمام درس‌ها کامل شد!"}</h2>
          <p style="margin:0 0 16px;font-size:13.5px;opacity:0.9;">${nextLesson ? nextLesson.objectiveFa : "می‌توانید بخش مرور را باز کنید."}</p>
          ${
            nextLesson
              ? `<button class="btn-primary-3d" id="btn-continue-learning" data-lesson-id="${nextLesson.id}">ادامه یادگیری</button>`
              : ""
          }
        </div>

        <div class="joghd-card">
          <div style="font-weight:700;margin-bottom:8px;">🎯 چالش‌های امروز</div>
          <div style="font-size:14px;margin-bottom:4px;">• تکمیل ۲ درس امروز: <strong>${hist.lessons} / 2</strong></div>
          <div style="font-size:14px;">• ۱۵ پاسخ صحیح در تمرین‌ها: <strong>${hist.correct} / 15</strong></div>
        </div>

        <button class="btn-outline" id="btn-quick-review">
          📚 مرور سریع واژگان (${dueWords} واژه آماده مرور)
        </button>
      </div>
      ${renderBottomNav()}
    `;
  }

  function renderPath() {
    return `
      ${renderTopStatusBar()}
      <div class="main-content">
        ${getSelectedUnits().map((unit) => `
          <div class="joghd-card">
            <div style="background:var(--forest);color:var(--white);padding:12px 14px;border-radius:14px;margin-bottom:12px;">
              <div style="font-size:12px;color:var(--mint);">سطح ${unit.level} • ${unit.levelTitle}</div>
              <div style="font-size:16px;font-weight:700;">${unit.titleFa}</div>
              <div style="font-size:12.5px;opacity:0.88;">${unit.descFa}</div>
            </div>
            ${unit.lessons
              .map((lesson, idx) => {
                const prog = state.lessonProgress[lesson.id] || { unlocked: false, completed: false, bestAccuracy: 0 };
                const isCurrent = prog.unlocked && !prog.completed;
                const cls = prog.completed ? "completed" : isCurrent ? "current" : "locked";
                const badge = prog.completed ? "✅" : prog.unlocked ? "▶️" : "🔒";
                const nextProg = idx < unit.lessons.length - 1 ? state.lessonProgress[unit.lessons[idx + 1].id] : null;
                const lineDone = prog.completed && nextProg?.unlocked;

                return `
                  <div class="lesson-node ${cls}" data-path-lesson="${lesson.id}" data-unlocked="${prog.unlocked}">
                    <div style="font-size:20px;">${badge}</div>
                    <div style="flex:1;">
                      <div style="font-weight:700;font-size:15px;">${lesson.titleFa}</div>
                      <div style="font-size:12px;color:var(--muted-text);">${lesson.minutes} دقیقه • +${lesson.xpReward} XP ${prog.completed ? `• دقت ${prog.bestAccuracy}٪` : ""}</div>
                    </div>
                    ${prog.completed && prog.bestAccuracy === 100 ? '<span title="نمره کامل">⭐</span>' : ""}
                  </div>
                  ${idx < unit.lessons.length - 1 ? `<div class="connector-line ${lineDone ? "done" : ""}"></div>` : ""}
                `;
              })
              .join("")}
          </div>
        `).join("")}
      </div>
      ${renderBottomNav()}
    `;
  }

  function findLessonById(id) {
    return getAllLessonsFlat().find((l) => l.id === id);
  }

  function renderLesson() {
    const lesson = findLessonById(activeLessonId);
    if (!lesson) {
      activeLessonId = null;
      return renderHome();
    }

    syncHeartRecovery();

    if (state.hearts <= 0 && lessonPhase !== "summary") {
      return `
        <div class="joghd-phone-frame" style="padding:24px;justify-content:center;align-items:center;text-align:center;">
          ${owlSvg("SLEEPING", 130)}
          <h2 style="margin:16px 0 8px;">قلب‌های امروزت تمام شد!</h2>
          <p style="color:var(--muted-text);line-height:1.7;">هر ۳۰ دقیقه یک قلب به صورت خودکار برمی‌گردد؛ اما می‌توانی همین الان با تمرین سریع قلب‌هایت را بازیابی کنی.</p>
          <button class="btn-primary-3d btn-orange-3d" id="btn-refill-hearts" style="margin-top:16px;">تمرین سریع و بازیابی ۵ قلب</button>
          <button class="btn-outline" id="btn-exit-lesson" style="margin-top:10px;">بازگشت به خانه</button>
        </div>
      `;
    }

    if (lessonPhase === "summary") {
      const accuracy = Math.round((correctCount / Math.max(1, lesson.exercises.length)) * 100);
      return `
        <div class="joghd-phone-frame" style="padding:24px;justify-content:center;align-items:center;text-align:center;">
          ${owlSvg("WELCOME", 150)}
          <h1 style="margin:16px 0 8px;font-size:24px;">آفرین! درس کامل شد</h1>
          <p style="color:var(--emerald);font-weight:700;font-size:16px;">دقت پاسخ‌گویی: ${accuracy}٪ • پاداش: +${lesson.xpReward} XP</p>
          <button class="btn-primary-3d" id="btn-finish-lesson" style="margin-top:24px;">ادامه مسیر یادگیری</button>
        </div>
      `;
    }

    if (lessonPhase === "intro") {
      return `
        <div class="joghd-phone-frame" style="padding:18px;justify-content:space-between;">
          <div>
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
              <button class="chip-btn" id="btn-exit-lesson">✕ خروج</button>
              <span style="font-size:13px;color:var(--muted-text);">${lesson.minutes} دقیقه • ${lesson.exercises.length} تمرین</span>
            </div>
            <h2 style="margin:6px 0;font-size:21px;">${lesson.titleFa}</h2>
            <p style="margin:0 0 14px;color:var(--muted-text);font-size:14px;">${lesson.objectiveFa}</p>

            <div class="joghd-card" style="background:rgba(185,245,201,0.35);margin-bottom:14px;">
              <div style="font-weight:700;color:var(--forest);margin-bottom:4px;">💡 نکته آموزشی جغد:</div>
              <div style="font-size:14px;line-height:1.65;">${lesson.teachNoteFa}</div>
            </div>

            ${
              lesson.newWords.length > 0
                ? `
                  <div style="font-weight:700;margin-bottom:8px;">واژگان کلیدی این درس:</div>
                  <div style="display:flex;flex-direction:column;gap:8px;">
                    ${lesson.newWords
                      .map(
                        (w) => `
                        <div class="joghd-card" style="padding:12px;display:flex;align-items:center;justify-content:space-between;gap:8px;">
                          <div>
                            ${getWordImagePosition(w.en) ? `<div role="img" aria-label="${escapeHtml(w.en)}" style="width:76px;height:76px;background-image:url(/lesson-images/flashcards.svg);background-size:400% 400%;background-position:${getWordImagePosition(w.en)};background-repeat:no-repeat;border-radius:14px;margin-bottom:5px;"></div>` : `<div style="font-size:26px;margin-bottom:4px;">${getWordEmoji(w.en)}</div>`}
            <div class="ltr-box" style="font-weight:700;font-size:17px;">${w.en}</div>
                            <div style="font-size:13.5px;">معنی: <strong>${w.fa}</strong> ${w.phonetic ? `(${w.phonetic})` : `<span style="color:var(--muted-text);">برای شنیدن تلفظ، دکمه صوتی را بزن.</span>`}</div>
                            <div style="font-size:12.5px;color:var(--forest);">مثال: ${w.exFa}</div>
                          </div>
                          <button class="chip-btn" data-speak="${escapeHtml(w.en)}">🔊</button>
                        </div>
                      `
                      )
                      .join("")}
                  </div>
                `
                : ""
            }
          </div>

          <button class="btn-primary-3d" id="btn-start-exercises" style="margin-top:18px;">شروع تمرین‌ها</button>
        </div>
      `;
    }

    const ex = lesson.exercises[exIndex];
    const exercisePrompt = ex.prompt ?? (ex.type === "WORD_MATCHING" ? "کلمات انگلیسی را به معنی فارسی وصل کنید" : "");
    const progressPct = ((exIndex + 1) / lesson.exercises.length) * 100;

    let exerciseBody = "";
    let canCheck = false;

    if (ex.type === "WORD_MATCHING") {
      canCheck = matchedPairsSet.length === ex.pairs.length;
      const lefts = ex.pairs.map((p) => p[0]);
      const rights = ex.pairs.map((p) => p[1]);

      exerciseBody = `
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
          <div style="display:flex;flex-direction:column;gap:8px;">
            ${lefts
              .map((en) => {
                const isDone = matchedPairsSet.includes(en);
                const isSel = selectedLeftMatch === en;
                return `<button class="option-btn ltr-box ${isSel || isDone ? "selected" : ""}" ${isDone || checkedAnswer ? "disabled" : ""} data-match-left="${escapeHtml(en)}">${en}</button>`;
              })
              .join("")}
          </div>
          <div style="display:flex;flex-direction:column;gap:8px;">
            ${rights
              .map((fa) => {
                const pair = ex.pairs.find((p) => p[1] === fa);
                const isDone = pair && matchedPairsSet.includes(pair[0]);
                return `<button class="option-btn ${isDone ? "selected" : ""}" ${isDone || checkedAnswer ? "disabled" : ""} data-match-right="${escapeHtml(fa)}">${fa}</button>`;
              })
              .join("")}
          </div>
        </div>
      `;
    } else if (ex.type === "TRANSLATION_BUILD" || ex.type === "SENTENCE_ORDER") {
      canCheck = builtTokens.length > 0;
      exerciseBody = `
        <div class="joghd-card ltr-box" style="min-height:66px;display:flex;flex-wrap:wrap;gap:8px;align-items:center;border:2px solid var(--emerald);margin-bottom:12px;">
          ${
            builtTokens.length === 0
              ? `<span style="color:var(--muted-text);font-size:13px;">Tap words below...</span>`
              : builtTokens
                  .map((tok, i) => `<button class="chip-btn" ${checkedAnswer ? "disabled" : ""} data-remove-token="${i}">${tok} ✕</button>`)
                  .join("")
          }
        </div>
        <div class="ltr-box" style="display:flex;flex-wrap:wrap;gap:8px;">
          ${ex.bank
            .map((tok) => {
              const used = builtTokens.filter((t) => t === tok).length;
              const total = ex.bank.filter((t) => t === tok).length;
              return `<button class="chip-btn" ${used >= total || checkedAnswer ? "disabled" : ""} data-add-token="${escapeHtml(tok)}">${tok}</button>`;
            })
            .join("")}
        </div>
      `;
    } else if (ex.type === "TEXT_INPUT") {
      canCheck = typedAnswer.trim().length > 0;
      exerciseBody = `
        <div class="joghd-card">
          <label for="input-typed-answer" style="display:block;font-size:13px;color:var(--muted-text);margin-bottom:8px;">پاسخت را با صفحه‌کلید انگلیسی بنویس:</label>
          <input id="input-typed-answer" type="text" autocomplete="off" value="${escapeHtml(typedAnswer)}" placeholder="Type your answer..." class="ltr-box" style="width:100%;padding:14px;border:2px solid var(--emerald);border-radius:14px;font-size:17px;background:white;" />
        </div>
      `;
    } else if (ex.type === "PRONUNCIATION_SPEAK") {
      canCheck = speechOutput.trim().length > 0;
      exerciseBody = `
        <div class="joghd-card" style="text-align:center;">
          <button class="btn-primary-3d btn-orange-3d" id="btn-record-speech" ${checkedAnswer ? "disabled" : ""}>🎤 ضبط صدا و تلفظ</button>
          ${speechOutput ? `<div style="margin-top:10px;color:var(--emerald);font-weight:700;">تشخیص داده شد: ${escapeHtml(speechOutput)}</div>` : ""}
          ${speechNotice ? `<div style="margin-top:8px;color:var(--error-red);font-size:13px;">${speechNotice}</div>` : ""}
          <button class="btn-outline" id="btn-skip-speech" ${checkedAnswer ? "disabled" : ""} style="margin-top:10px;">فعلاً نمی‌توانم صحبت کنم (ادامه)</button>
        </div>
      `;
    } else {
      canCheck = selectedOption !== null;
      exerciseBody = `
        <div style="display:flex;flex-direction:column;gap:10px;">
          ${ex.options
            .map((opt) => {
              const isEn = /^[A-Za-z0-9\s.,?!']+$/.test(opt);
              return `
                <button class="option-btn ${isEn ? "ltr-box" : ""} ${selectedOption === opt ? "selected" : ""}" ${checkedAnswer ? "disabled" : ""} data-option="${escapeHtml(opt)}">
                  ${opt}
                </button>
              `;
            })
            .join("")}
        </div>
      `;
    }

    const promptIsEn = /^[A-Za-z0-9\s.,?!']+$/.test(exercisePrompt);

    return `
      <div class="joghd-phone-frame" style="padding:16px;justify-content:space-between;">
        <div>
          <div style="display:flex;align-items:center;gap:10px;margin-bottom:14px;">
            <button class="chip-btn" id="btn-exit-lesson">✕</button>
            <div class="progress-track" style="flex:1;">
              <div class="progress-fill" style="width:${progressPct}%"></div>
            </div>
            <span style="font-weight:700;">❤️ ${state.hearts}</span>
          </div>

          <h3 style="margin:0 0 10px;font-size:18px;">${ex.instruction}</h3>

          ${
            ex.grammarTip
              ? `<div class="joghd-card" style="background:rgba(185,245,201,0.4);padding:12px;margin-bottom:12px;font-size:13.5px;color:var(--forest);">${ex.grammarTip}</div>`
              : ""
          }

          <div class="joghd-card" style="margin-bottom:14px;">
            ${ex.imagePosition ? `<div role="img" aria-label="${escapeHtml(ex.prompt || "آموزش تصویری")}" style="width:170px;height:150px;background-image:url(/lesson-images/flashcards.svg);background-size:400% 400%;background-position:${ex.imagePosition};background-repeat:no-repeat;margin:0 auto 10px;border-radius:16px;background-color:#fff;"></div>` : ex.emoji ? `<div style="font-size:44px;text-align:center;margin-bottom:8px;">${ex.emoji}</div>` : ""}
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
              <div class="${promptIsEn ? "ltr-box" : ""}" style="font-size:17px;font-weight:700;white-space:pre-line;">${exercisePrompt}</div>
              ${
                ex.audioText
                  ? `<div style="display:flex;gap:6px;">
                       <button class="chip-btn" data-speak="${escapeHtml(ex.audioText)}" title="پخش عادی">🔊</button>
                       <button class="chip-btn" data-speak-slow="${escapeHtml(ex.audioText)}" title="پخش آهسته">🐢</button>
                     </div>`
                  : ""
              }
            </div>
          </div>

          ${exerciseBody}
        </div>

        <div style="margin-top:16px;">
          ${
            checkedAnswer
              ? `
                <div class="joghd-card" style="background:${lastAnswerCorrect ? "var(--mint)" : "rgba(224,82,82,0.15)"};margin-bottom:10px;">
                  <div style="font-weight:700;color:${lastAnswerCorrect ? "var(--forest)" : "var(--error-red)"};">
                    ${lastAnswerCorrect ? "عالی بود! پاسخ صحیح است." : `پاسخ صحیح: ${ex.answer || "تطبیق کامل"}`}
                  </div>
                  <div style="font-size:13.5px;margin-top:4px;">${ex.explanation}</div>
                </div>
                <button class="btn-primary-3d" id="btn-next-exercise">
                  ${exIndex < lesson.exercises.length - 1 ? "سوال بعدی" : "پایان درس"}
                </button>
              `
              : `<button class="btn-primary-3d" id="btn-check-answer" ${canCheck ? "" : "disabled"}>بررسی پاسخ</button>`
          }
        </div>
      </div>
    `;
  }

  function renderReviewPractice() {
    if (reviewPracticeFinished) {
      return `
        ${renderTopStatusBar()}
        <div class="main-content" style="text-align:center;">
          <div class="joghd-card">
            <img src="./icon.png" alt="جغد" style="width:112px;height:112px;object-fit:contain;border-radius:24px;" />
            <h2>مرور امروز تمام شد!</h2>
            <p style="font-size:20px;color:var(--emerald);font-weight:800;">${reviewPracticeCorrect} از ${reviewPracticeQuestions.length} پاسخ درست</p>
            <p style="color:var(--muted-text);line-height:1.7;">واژه‌هایی که سخت‌تر بودند زودتر دوباره برای مرور برمی‌گردند.</p>
            <button class="btn-primary-3d" id="btn-close-review-practice">بازگشت به مرور واژگان</button>
          </div>
        </div>
        ${renderBottomNav()}
      `;
    }
    const q = reviewPracticeQuestions[reviewPracticeIndex];
    if (!q) return "";
    return `
      ${renderTopStatusBar()}
      <div class="main-content">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <strong>مرور هوشمند واژگان</strong>
          <span>${reviewPracticeIndex+1} از ${reviewPracticeQuestions.length}</span>
        </div>
        <div class="progress-track"><div class="progress-fill" style="width:${((reviewPracticeIndex+1)/reviewPracticeQuestions.length)*100}%"></div></div>
        <div class="joghd-card" style="text-align:center;">
          <div style="font-size:12px;color:var(--muted-text);">معنی این واژه چیست؟</div>
          <div class="ltr-box" style="font-size:26px;font-weight:800;margin:12px 0;">${escapeHtml(q.prompt)}</div>
          <button class="chip-btn" data-speak="${escapeHtml(q.prompt)}">🔊 شنیدن تلفظ</button>
        </div>
        ${q.options.map((option)=>`<button class="option-btn ${reviewPracticeSelected===option?"selected":""}" data-review-option="${escapeHtml(option)}" ${reviewPracticeChecked?"disabled":""}>${escapeHtml(option)}</button>`).join("")}
        ${reviewPracticeChecked?`<div class="joghd-card" style="background:${reviewPracticeSelected===q.answer?"var(--mint)":"rgba(224,82,82,.12)"};">${reviewPracticeSelected===q.answer?"آفرین، درست بود!":`پاسخ درست: ${escapeHtml(q.answer)}`}</div>`:""}
        <button class="btn-primary-3d" id="${reviewPracticeChecked?"btn-review-next":"btn-review-check"}" ${!reviewPracticeChecked&&!reviewPracticeSelected?"disabled":""}>${reviewPracticeChecked?(reviewPracticeIndex===reviewPracticeQuestions.length-1?"دیدن نتیجه":"واژه بعدی"):"بررسی پاسخ"}</button>
      </div>
      ${renderBottomNav()}
    `;
  }

  function renderReview() {
    if (reviewPracticeMode) return renderReviewPractice();
    const now = Date.now();
    let list = state.vocabulary;
    if (reviewTab === "due") {
      list = state.vocabulary.filter((w) => (w.nextReview || 0) <= now || (w.wrongCount || 0) > 0);
    } else if (reviewTab === "fav") {
      list = state.vocabulary.filter((w) => w.favorite);
    }

    return `
      ${renderTopStatusBar()}
      <div class="tabs-row">
        <button class="tab-btn ${reviewTab === "all" ? "active" : ""}" data-rev-tab="all">همه (${state.vocabulary.length})</button>
        <button class="tab-btn ${reviewTab === "due" ? "active" : ""}" data-rev-tab="due">نیازمند مرور</button>
        <button class="tab-btn ${reviewTab === "fav" ? "active" : ""}" data-rev-tab="fav">نشان‌شده‌ها</button>
      </div>
      <div class="main-content">
        <button class="btn-primary-3d" id="btn-start-review-practice" style="margin-bottom:12px;">🧠 شروع مرور هوشمند</button>

        ${
          list.length === 0
            ? `
              <div class="joghd-card" style="text-align:center;padding:28px 16px;">
                ${owlSvg("BOOK", 110)}
                <div style="font-weight:700;margin-top:10px;">هنوز واژه‌ای در این فهرست ثبت نشده است.</div>
                <div style="font-size:13px;color:var(--muted-text);margin-top:4px;">با گذراندن درس‌ها، واژگان جدید به صورت خودکار به اینجا اضافه می‌شوند.</div>
              </div>
            `
            : list
                .map(
                  (w) => `
                  <div class="joghd-card" style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
                    <div>
                      <div class="ltr-box" style="font-weight:700;font-size:17px;">${w.en}</div>
                      <div style="font-size:13.5px;">${w.fa} • تلفظ: ${w.phonetic}</div>
                      <div style="font-size:12.5px;color:var(--forest);">مثال: ${w.exFa}</div>
                    </div>
                    <div style="display:flex;gap:6px;">
                      <button class="chip-btn" data-speak="${escapeHtml(w.en)}">🔊</button>
                      <button class="chip-btn" data-fav-word="${w.id}">${w.favorite ? "★" : "☆"}</button>
                    </div>
                  </div>
                `
                )
                .join("")
        }
      </div>
      ${renderBottomNav()}
    `;
  }

  function renderLeague() {
    const rows = [
      { name: "سارا (تمرینی)", xp: 340 },
      { name: "امیر (تمرینی)", xp: 210 },
      { name: `${state.nickname} (شما)`, xp: state.xp },
      { name: "نگار (تمرینی)", xp: 95 }
    ].sort((a, b) => b.xp - a.xp);

    return `
      ${renderTopStatusBar()}
      <div class="main-content">
        <div class="forest-hero-card">
          <div style="font-size:18px;font-weight:700;">🏆 لیگ زمردی (حالت تمرینی آفلاین)</div>
          <div style="font-size:13px;color:var(--mint);margin-top:4px;">رقابت تمرینی محلی بدون نیاز به حساب کاربری یا سرور</div>
        </div>
        ${rows
          .map((r, i) => {
            const isMe = r.name.includes("(شما)");
            return `
              <div class="joghd-card" style="display:flex;justify-content:space-between;align-items:center;background:${isMe ? "rgba(185,245,201,0.5)" : "var(--white)"};">
                <div style="font-weight:${isMe ? "700" : "500"};">${i + 1}. ${escapeHtml(r.name)}</div>
                <div style="color:var(--emerald);font-weight:700;">${r.xp} XP</div>
              </div>
            `;
          })
          .join("")}
      </div>
      ${renderBottomNav()}
    `;
  }

  function renderProfile() {
    const completedCount = getAllLessonsFlat().filter((l) => state.lessonProgress[l.id]?.completed).length;

    return `
      ${renderTopStatusBar()}
      <div class="main-content">
        <div class="joghd-card" style="text-align:center;">
          ${owlSvg("WELCOME", 86)}
          <div style="margin-top:10px;text-align:right;">
            <label style="font-size:13px;color:var(--muted-text);display:block;margin-bottom:4px;">نام نمایشی شما</label>
            <input id="input-nickname" type="text" value="${escapeHtml(state.nickname)}" maxlength="32" style="width:100%;padding:10px 12px;border-radius:12px;border:1.5px solid var(--locked-gray);font-family:inherit;font-size:15px;" />
            <label style="font-size:13px;color:var(--muted-text);display:block;margin:12px 0 4px;">هدف یادگیری</label>
            <select id="select-learning-purpose" style="width:100%;padding:11px;border-radius:12px;border:1.5px solid var(--locked-gray);font:inherit;background:white;">
              <option value="conversation" ${state.learningPurpose==="conversation"?"selected":""}>مکالمه و زندگی روزمره</option>
              <option value="travel" ${state.learningPurpose==="travel"?"selected":""}>سفر و گردشگری</option>
              <option value="work" ${state.learningPurpose==="work"?"selected":""}>کار و پیشرفت شغلی</option>
              <option value="study" ${state.learningPurpose==="study"?"selected":""}>تحصیل و آزمون</option>
              <option value="culture" ${state.learningPurpose==="culture"?"selected":""}>فیلم، کتاب و سرگرمی</option>
            </select>
            <button class="btn-primary-3d" id="btn-save-profile" style="margin-top:12px;">ذخیره اطلاعات پروفایل</button>
          </div>
        </div>

        <div class="joghd-card">
          <div style="font-weight:700;margin-bottom:8px;">📊 آمار و پیشرفت</div>
          <div style="font-size:14px;margin-bottom:4px;">• مجموع XP: <strong>${state.xp}</strong></div>
          <div style="font-size:14px;margin-bottom:4px;">• سطح انتخاب‌شده: <strong>${state.selectedLevel}</strong></div>
          <div style="font-size:14px;margin-bottom:4px;">• آزمون‌های قبول‌شده: <strong>${Object.keys(state.levelExamsPassed || {}).filter((level)=>state.levelExamsPassed[level]).length} از ۷</strong></div>
          <div style="font-size:14px;margin-bottom:4px;">• درس‌های تکمیل‌شده: <strong>${completedCount}</strong></div>
          <div style="font-size:14px;margin-bottom:4px;">• واژگان ثبت‌شده: <strong>${state.vocabulary.length}</strong></div>
          <div style="font-size:14px;">• استریک فعلی / بهترین: <strong>${state.streak} / ${state.bestStreak} روز</strong></div>
        </div>

        <div class="joghd-card">
          <div style="font-weight:700;margin-bottom:8px;">🏅 دستاوردها</div>
          ${state.achievements
            .map(
              (a) => `
              <div style="font-size:14px;margin-bottom:6px;color:${a.unlocked ? "var(--emerald)" : "var(--muted-text)"};">
                ${a.unlocked ? "✅" : "🔒"} <strong>${a.title}</strong> (${a.current}/${a.target})
              </div>
            `
            )
            .join("")}
        </div>

        <div class="joghd-card" style="display:flex;flex-direction:column;gap:10px;">
          <div style="font-weight:700;">⚙️ تنظیمات</div>
          <label style="display:flex;justify-content:space-between;align-items:center;font-size:14px;">
            <span>صدا و تلفظ</span>
            <input type="checkbox" id="toggle-sound" ${state.settings.sound ? "checked" : ""} />
          </label>
          <label style="display:flex;justify-content:space-between;align-items:center;font-size:14px;">
            <span>بازخورد لمسی</span>
            <input type="checkbox" id="toggle-haptics" ${state.settings.haptics ? "checked" : ""} />
          </label>
          <label style="display:flex;justify-content:space-between;align-items:center;font-size:14px;">
            <span>یادآور روزانه</span>
            <input type="checkbox" id="toggle-reminder" ${state.settings.reminder ? "checked" : ""} />
          </label>

          <button class="btn-outline" id="btn-export-json" style="margin-top:6px;">📋 کپی نسخه پشتیبان (JSON)</button>
          <button class="btn-outline" id="btn-open-reset" style="border-color:var(--error-red);color:var(--error-red);">🗑️ بازنشانی کل پیشرفت</button>

          ${
            backupPreviewText
              ? `<textarea readonly rows="4" class="ltr-box" style="width:100%;font-size:11px;border-radius:10px;padding:8px;">${escapeHtml(backupPreviewText)}</textarea>`
              : ""
          }

          <div style="font-size:12px;color:var(--muted-text);line-height:1.6;margin-top:4px;">
            درباره JOGHD (جغد) • نسخه ۱.۰.۰ — تمامی داده‌ها به صورت کاملاً محلی ذخیره می‌شوند.
          </div>
        </div>
      </div>
      ${renderBottomNav()}
      ${
        showResetConfirm
          ? `
            <div class="modal-backdrop">
              <div class="modal-card">
                <h3 style="margin:0 0 8px;">بازنشانی کامل پیشرفت؟</h3>
                <p style="font-size:13.5px;color:var(--muted-text);line-height:1.6;">تمام امتیازها، درس‌ها، استریک و واژگان ذخیره‌شده پاک می‌شوند و برنامه از ابتدا شروع خواهد شد.</p>
                <div style="display:flex;gap:10px;margin-top:16px;">
                  <button class="btn-primary-3d" id="btn-confirm-reset" style="background:var(--error-red);box-shadow:0 4px 0 #a93232;">بله، پاک شود</button>
                  <button class="btn-outline" id="btn-cancel-reset">انصراف</button>
                </div>
              </div>
            </div>
          `
          : ""
      }
    `;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/"/g, "&quot;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function openLesson(lessonId) {
    const prog = state.lessonProgress[lessonId];
    if (!prog || !prog.unlocked) {
      showToast("ابتدا درس‌های قبلی را کامل کنید!");
      return;
    }
    activeLessonId = lessonId;
    lessonPhase = "intro";
    exIndex = 0;
    correctCount = 0;
    resetQuestionInputs();
    renderApp();
  }

  function resetQuestionInputs() {
    selectedOption = null;
    builtTokens = [];
    selectedLeftMatch = null;
    matchedPairsSet = [];
    speechOutput = "";
    typedAnswer = "";
    speechNotice = "";
    checkedAnswer = false;
    lastAnswerCorrect = false;
  }

  function evaluateCurrentExercise(ex) {
    if (ex.type === "WORD_MATCHING") {
      return matchedPairsSet.length === ex.pairs.length;
    }
    if (ex.type === "TRANSLATION_BUILD" || ex.type === "SENTENCE_ORDER") {
      return builtTokens.join(" ").trim() === ex.answer.trim();
    }
    if (ex.type === "TEXT_INPUT") {
      const normalize = (value) => String(value || "").toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
      return normalize(typedAnswer) === normalize(ex.answer);
    }
    if (ex.type === "PRONUNCIATION_SPEAK") {
      const normalize = (value) => String(value || "").toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
      const target = normalize(ex.targetSpeech || ex.answer);
      const spoken = normalize(speechOutput);
      if (!target || !spoken) return false;
      const targetWords = target.split(" ");
      const matched = targetWords.filter((word) => spoken.split(" ").includes(word)).length;
      return spoken === target || matched / Math.max(1, targetWords.length) >= 0.65;
    }
    return selectedOption === ex.answer;
  }

  function finalizeLessonProgress(lesson, accuracy, totalCorrect) {
    const prev = state.lessonProgress[lesson.id] || { unlocked: true, completed: false, bestAccuracy: 0 };
    const alreadyDone = prev.completed;
    const gainedXp = alreadyDone ? 5 : lesson.xpReward;

    state.lessonProgress[lesson.id] = {
      unlocked: true,
      completed: true,
      bestAccuracy: Math.max(prev.bestAccuracy || 0, accuracy)
    };

    const all = getSelectedLessons();
    const idx = all.findIndex((l) => l.id === lesson.id);
    if (idx !== -1 && idx + 1 < all.length) {
      const nextId = all[idx + 1].id;
      state.lessonProgress[nextId] = {
        unlocked: true,
        completed: Boolean(state.lessonProgress[nextId]?.completed),
        bestAccuracy: Number(state.lessonProgress[nextId]?.bestAccuracy || 0)
      };
    }

    lesson.newWords.forEach((w) => {
      if (!state.vocabulary.some((item) => item.id === w.id)) {
        state.vocabulary.unshift({
          ...w,
          favorite: false,
          wrongCount: 0,
          nextReview: Date.now() + 12 * 3600 * 1000,
          wrongCount: 0,
          reviewStage: 0
        });
      }
    });

    const today = getTodayIso();
    const yesterday = getYesterdayIso();
    state.xp += gainedXp;
    if (state.lastStudyDate === today) {
      state.streak = Math.max(1, state.streak);
    } else if (state.lastStudyDate === yesterday) {
      state.streak += 1;
    } else {
      state.streak = 1;
    }
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    state.lastStudyDate = today;

    const dayHist = state.dailyHistory[today] || { minutes: 0, lessons: 0, correct: 0 };
    state.dailyHistory[today] = {
      minutes: dayHist.minutes + lesson.minutes,
      lessons: dayHist.lessons + (alreadyDone ? 0 : 1),
      correct: dayHist.correct + totalCorrect
    };

    const completedCount = all.filter((l) => state.lessonProgress[l.id]?.completed).length;
    state.achievements = state.achievements.map((ach) => {
      let cur = ach.current;
      if (ach.id === "ach_first_lesson") cur = completedCount;
      if (ach.id === "ach_100_xp") cur = state.xp;
      if (ach.id === "ach_3_streak" || ach.id === "ach_7_streak") cur = state.bestStreak;
      cur = Math.min(ach.target, cur);
      return { ...ach, current: cur, unlocked: cur >= ach.target };
    });

    persistState();
  }

  async function startVoiceRecognition() {
    speechNotice = "";
    speechOutput = "";
    const lesson = findLessonById(activeLessonId);
    const ex = lesson?.exercises?.[exIndex];
    const target = ex?.targetSpeech || ex?.answer || ex?.prompt || "";
    const lang = ex?.speechLanguage || "en-US";

    if (Capacitor.isNativePlatform()) {
      try {
        const availability = await SpeechRecognition.available();
        if (!availability.available) {
          throw new Error("recognition-unavailable");
        }
        const permission = await SpeechRecognition.requestPermissions();
        if (permission.speechRecognition !== "granted") {
          throw new Error("microphone-permission-denied");
        }
        showToast("در حال گوش دادن... انگلیسی صحبت کنید");
        const result = await SpeechRecognition.start({
          language: lang,
          maxResults: 1,
          prompt: "Speak the sentence shown in JOGHD",
          popup: true,
          partialResults: false
        });
        speechOutput = result.matches?.[0] || "";
        speechNotice = speechOutput
          ? ""
          : "گفتار دریافت نشد؛ دوباره تلاش کنید و اجازهٔ میکروفون را بررسی کنید.";
        renderApp();
        return;
      } catch (error) {
        speechNotice = error?.message === "microphone-permission-denied"
          ? "دسترسی میکروفون داده نشد. از تنظیمات گوشی، اجازهٔ میکروفون JOGHD را فعال کنید."
          : "تشخیص گفتار اندروید در دسترس نیست. سرویس گفتار گوشی و زبان انگلیسی را بررسی کنید.";
        renderApp();
        return;
      }
    }

    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      speechNotice = "تشخیص گفتار در این مرورگر پشتیبانی نمی‌شود؛ از نسخهٔ اندروید JOGHD استفاده کنید.";
      renderApp();
      return;
    }
    try {
      const rec = new SpeechRec();
      rec.lang = lang;
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      rec.onresult = (event) => {
        speechOutput = event.results?.[0]?.[0]?.transcript || "";
        speechNotice = "";
        renderApp();
      };
      rec.onerror = () => {
        speechNotice = "صدا دریافت نشد. مجوز میکروفون و اتصال سرویس گفتار را بررسی کنید.";
        renderApp();
      };
      rec.start();
      showToast("در حال گوش دادن... صحبت کنید");
    } catch (_) {
      speechNotice = "امکان فعال‌سازی میکروفون وجود ندارد؛ مجوز میکروفون را بررسی کنید.";
      renderApp();
    }
  }

  function startLevelExam() {
    examLevel = state.selectedLevel;
    const words = getSelectedLessons(examLevel).flatMap((lesson) => lesson.newWords || []);
    const uniqueWords = [...new Map(words.map((word) => [word.en, word])).values()];
    const shuffledWords = [...uniqueWords].sort(() => Math.random() - 0.5);
    const wordQuestions = shuffledWords.slice(0, 10).map((word, index) => {
      const reverse = index % 2 === 1;
      const pool = reverse ? uniqueWords.map((w) => w.en) : uniqueWords.map((w) => w.fa);
      const answer = reverse ? word.en : word.fa;
      const distractors = [...new Set(pool.filter((value) => value !== answer))].sort(() => Math.random() - 0.5).slice(0, 3);
      return {
        prompt: reverse ? word.fa : word.en,
        options: [answer, ...distractors].sort(() => Math.random() - 0.5),
        answer,
        instruction: reverse ? "معادل انگلیسی این عبارت کدام است؟" : "معنی فارسی این واژه چیست؟"
      };
    });

    const skillExercises = getSelectedLessons(examLevel)
      .flatMap((lesson) => lesson.exercises || [])
      .filter((ex) => ["LISTENING_CHOICE", "GRAMMAR_CHOICE", "CONVERSATION", "STORY_COMPREHENSION", "FILL_IN_BLANK"].includes(ex.type)
        && Array.isArray(ex.options) && ex.options.length >= 2 && ex.options.includes(ex.answer));
    const pick = (type, count) => {
      const pool = skillExercises.filter((ex) => ex.type === type);
      const unique = [...new Map(pool.map((ex) => [String(ex.audioText || ex.prompt || "") + "|" + ex.answer, ex])).values()];
      return unique.sort(() => Math.random() - 0.5).slice(0, count).map((ex) => ({
        prompt: ex.type === "LISTENING_CHOICE" ? "به صوت گوش بده و گزینه درست را انتخاب کن" : ex.prompt,
        options: [...ex.options],
        answer: ex.answer,
        audioText: ex.audioText || "",
        instruction: ex.instruction || "گزینه درست را انتخاب کن"
      }));
    };
    const skillQuestions = [
      ...pick("LISTENING_CHOICE", 4),
      ...pick("GRAMMAR_CHOICE", 1),
      ...pick("CONVERSATION", 1),
      ...pick("STORY_COMPREHENSION", 2),
      ...pick("FILL_IN_BLANK", 2)
    ];
    const combined = [...wordQuestions, ...skillQuestions].sort(() => Math.random() - 0.5);
    examQuestions = combined.slice(0, 20);

    if (examQuestions.length < 20) {
      const fallback = shuffledWords.slice(10).map((word) => ({
        prompt: word.en,
        options: [word.fa, ...uniqueWords.filter((w) => w.en !== word.en).slice(0, 3).map((w) => w.fa)],
        answer: word.fa,
        instruction: "معنی فارسی این واژه چیست؟"
      }));
      examQuestions.push(...fallback.slice(0, 20 - examQuestions.length));
    }
    examIndex = 0;
    examCorrect = 0;
    examSelected = null;
    examChecked = false;
    examLastCorrect = false;
    examResult = null;
    activeExam = true;
  }

  function renderLevelExam() {
    const q = examQuestions[examIndex];
    if (!q) return "";
    return `
      <div class="joghd-phone-frame" style="padding:18px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;">
          <strong>آزمون پایان سطح ${examLevel} • ${LEVEL_LABELS[examLevel]}</strong>
          <span>سؤال ${examIndex + 1} از ۲۰</span>
        </div>
        <div class="progress-track" style="margin-bottom:20px;"><div class="progress-fill" style="width:${((examIndex + 1) / 20) * 100}%"></div></div>
        <div class="joghd-card" style="text-align:center;margin-bottom:16px;">
          <div style="font-size:13px;color:var(--muted-text);margin-bottom:10px;">${q.instruction}</div>
          <div style="display:flex;align-items:center;justify-content:center;gap:8px;flex-wrap:wrap;">
            <div class="${/^[A-Za-z]/.test(q.prompt) ? "ltr-box" : ""}" style="font-size:25px;font-weight:800;">${escapeHtml(q.prompt)}</div>
            ${q.audioText ? `<button class="chip-btn" data-speak="${escapeHtml(q.audioText)}">🔊 پخش صوت</button>` : ""}
          </div>
        </div>
        <div style="display:flex;flex-direction:column;gap:10px;">
          ${q.options.map((option) => `<button class="option-btn ${/^[A-Za-z]/.test(option) ? "ltr-box" : ""} ${examSelected === option ? "selected" : ""}" data-exam-option="${escapeHtml(option)}" ${examChecked ? "disabled" : ""}>${escapeHtml(option)}</button>`).join("")}
        </div>
        ${examChecked ? `<div class="joghd-card" style="margin-top:14px;background:${examLastCorrect ? "var(--mint)" : "rgba(224,82,82,.12)"};">${examLastCorrect ? "آفرین، درست بود!" : `پاسخ درست: ${escapeHtml(q.answer)}`}</div>` : ""}
        <button class="btn-primary-3d" id="${examChecked ? "btn-exam-next" : "btn-exam-check"}" style="margin-top:20px;" ${!examChecked && !examSelected ? "disabled" : ""}>${examChecked ? (examIndex === 19 ? "دیدن نتیجه آزمون" : "سؤال بعدی") : "ثبت پاسخ"}</button>
      </div>
    `;
  }

  function renderExamResult() {
    const passed = examResult.passed;
    const next = getNextLevel(examLevel);
    return `
      <div class="joghd-phone-frame" style="padding:24px;justify-content:center;align-items:center;text-align:center;">
        ${owlSvg(passed ? "WELCOME" : "BOOK", 145)}
        <h1 style="font-size:25px;">${passed ? "آفرین، قهرمان جغد!" : "یک بار دیگر تلاش کن!"}</h1>
        <p style="font-size:18px;color:var(--emerald);font-weight:800;">${examResult.score} از ۲۰ پاسخ درست</p>
        <p style="line-height:1.8;color:var(--muted-text);">${passed ? (next ? `آزمون سطح ${examLevel} را با موفقیت گذراندی! از امروز وارد سطح ${next}، یعنی «${LEVEL_LABELS[next]}» می‌شوی. به مسیر تازه‌ات افتخار کن؛ هر قدمت تو را به تسلط بیشتر نزدیک می‌کند!` : "تو آزمون نهایی C2 را هم با موفقیت گذراندی! تمام مسیر هفت‌گانه جغد را به پایان رساندی؛ این دستاورد فوق‌العاده است.") : `برای قبولی در آزمون سطح ${examLevel} باید حداقل ۱۶ پاسخ درست داشته باشی. درس‌هایت محفوظ است؛ مرور کن و دوباره امتحان بده.`}</p>
        <button class="btn-primary-3d" id="btn-exam-result-action">${passed ? "دیدن پیام تبریک" : "تلاش دوباره در آزمون"}</button>
      </div>
    `;
  }

  function renderPromotion() {
    const completedAll = !promotionLevel;
    return `
      <div class="joghd-phone-frame" style="padding:24px;justify-content:center;align-items:center;text-align:center;">
        ${owlSvg("WELCOME", 155)}
        <div style="color:var(--emerald);font-weight:800;">تبریک ${escapeHtml(state.nickname)}! 🎉</div>
        <h1 style="font-size:26px;">${completedAll ? "قهرمان واقعی جغد شدی!" : `به سطح ${promotionLevel} رسیدی!`}</h1>
        <p style="line-height:1.8;color:var(--muted-text);">${completedAll ? "تو تمام هفت سطح زبان انگلیسی را با موفقیت پشت سر گذاشتی. تلاش و پشتکارت شایسته تحسین است!" : `با تلاش و پشتکار، آزمون سطح قبلی را با موفقیت گذراندی. حالا وارد مرحله «${LEVEL_LABELS[promotionLevel]}» شدی. درس‌های تازه و چالش‌های جذاب منتظرت هستند؛ به خودت افتخار کن!`}</p>
        <button class="btn-primary-3d" id="btn-start-medium">${completedAll ? "بازگشت به خانه" : `شروع یادگیری سطح ${promotionLevel}`}</button>
      </div>
    `;
  }

  function renderApp() {
    const root = document.getElementById("app");
    if (!root) return;

    let content = "";
    if (!state.onboardingCompleted) {
      content = renderOnboarding();
    } else if (promotionResult) {
      content = renderPromotion();
    } else if (examResult) {
      content = renderExamResult();
    } else if (activeExam) {
      content = renderLevelExam();
    } else if (activeLessonId) {
      content = renderLesson();
    } else if (activeTab === "home") {
      content = renderHome();
    } else if (activeTab === "path") {
      content = renderPath();
    } else if (activeTab === "review") {
      content = renderReview();
    } else if (activeTab === "league") {
      content = renderLeague();
    } else {
      content = renderProfile();
    }

    const toastHtml = currentToast ? `<div class="toast-banner">${escapeHtml(currentToast)}</div>` : "";
    root.innerHTML = `${toastHtml}${content}`;
    bindEvents();
  }

  function bindEvents() {
    document.querySelectorAll("[data-nav]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeTab = btn.getAttribute("data-nav");
        activeLessonId = null;
        renderApp();
      });
    });

    const nextOnb = document.getElementById("btn-onboarding-next");
    if (nextOnb) {
      nextOnb.addEventListener("click", () => {
        if (onboardingStep === 6) {
          const nameInput = document.getElementById("input-onboarding-name");
          tempName = (nameInput?.value || tempName).trim();
          if (!tempName) {
            showToast("لطفاً اسمت را وارد کن تا پروفایلت کامل شود.");
            return;
          }
        }
        if (onboardingStep < 8) {
          onboardingStep += 1;
          renderApp();
        } else {
          state.onboardingCompleted = true;
          state.selectedLevel = tempLevel;
          state.dailyGoalMinutes = tempGoal;
          state.nickname = tempName.trim() || "زبان‌آموز جغد";
          state.learningPurpose = tempPurpose;
          unlockSelectedStartingLesson(tempLevel);
          persistState();
          renderApp();
        }
      });
    }

    document.querySelectorAll("[data-pick-level]").forEach((el) => {
      el.addEventListener("click", () => {
        tempLevel = el.getAttribute("data-pick-level");
        renderApp();
      });
    });

    document.querySelectorAll("[data-pick-purpose]").forEach((el) => {
      el.addEventListener("click", () => {
        tempPurpose = el.getAttribute("data-pick-purpose");
        renderApp();
      });
    });

    document.querySelectorAll("[data-pick-goal]").forEach((el) => {
      el.addEventListener("click", () => {
        tempGoal = Number(el.getAttribute("data-pick-goal"));
        renderApp();
      });
    });

    const saveProfile = document.getElementById("btn-save-profile");
    if (saveProfile) saveProfile.addEventListener("click", () => {
      const nickname = (document.getElementById("input-nickname")?.value || "").trim();
      if (!nickname) {
        showToast("نام نمایشی را وارد کن.");
        return;
      }
      state.nickname = nickname.slice(0,32);
      state.learningPurpose = document.getElementById("select-learning-purpose")?.value || "conversation";
      persistState();
      showToast("اطلاعات پروفایل ذخیره شد.");
    });

    const btnCont = document.getElementById("btn-continue-learning");
    if (btnCont) {
      btnCont.addEventListener("click", () => openLesson(btnCont.getAttribute("data-lesson-id")));
    }

    const btnQuickRev = document.getElementById("btn-quick-review");
    if (btnQuickRev) {
      btnQuickRev.addEventListener("click", () => {
        activeTab = "review";
        renderApp();
      });
    }

    document.querySelectorAll("[data-path-lesson]").forEach((el) => {
      el.addEventListener("click", () => {
        const id = el.getAttribute("data-path-lesson");
        const unlocked = el.getAttribute("data-unlocked") === "true";
        if (!unlocked) {
          showToast("ابتدا درس‌های قبلی را کامل کنید!");
          return;
        }
        openLesson(id);
      });
    });

    const btnExit = document.getElementById("btn-exit-lesson");
    if (btnExit) {
      btnExit.addEventListener("click", () => {
        activeLessonId = null;
        renderApp();
      });
    }

    const btnStartEx = document.getElementById("btn-start-exercises");
    if (btnStartEx) {
      btnStartEx.addEventListener("click", () => {
        lessonPhase = "exercise";
        exIndex = 0;
        resetQuestionInputs();
        renderApp();
      });
    }

    document.querySelectorAll("[data-speak]").forEach((b) => {
      b.addEventListener("click", (ev) => {
        ev.stopPropagation();
        speakText(b.getAttribute("data-speak"), false);
      });
    });

    document.querySelectorAll("[data-speak-slow]").forEach((b) => {
      b.addEventListener("click", (ev) => {
        ev.stopPropagation();
        speakText(b.getAttribute("data-speak-slow"), true);
      });
    });

    document.querySelectorAll("[data-option]").forEach((b) => {
      b.addEventListener("click", () => {
        selectedOption = b.getAttribute("data-option");
        renderApp();
      });
    });

    document.querySelectorAll("[data-add-token]").forEach((b) => {
      b.addEventListener("click", () => {
        builtTokens.push(b.getAttribute("data-add-token"));
        renderApp();
      });
    });

    document.querySelectorAll("[data-remove-token]").forEach((b) => {
      b.addEventListener("click", () => {
        const idx = Number(b.getAttribute("data-remove-token"));
        builtTokens.splice(idx, 1);
        renderApp();
      });
    });

    document.querySelectorAll("[data-match-left]").forEach((b) => {
      b.addEventListener("click", () => {
        selectedLeftMatch = b.getAttribute("data-match-left");
        renderApp();
      });
    });

    document.querySelectorAll("[data-match-right]").forEach((b) => {
      b.addEventListener("click", () => {
        const fa = b.getAttribute("data-match-right");
        const lesson = findLessonById(activeLessonId);
        const ex = lesson?.exercises[exIndex];
        if (ex && selectedLeftMatch) {
          const pair = ex.pairs.find((p) => p[0] === selectedLeftMatch && p[1] === fa);
          if (pair) {
            if (!matchedPairsSet.includes(selectedLeftMatch)) {
              matchedPairsSet.push(selectedLeftMatch);
            }
            selectedLeftMatch = null;
          } else {
            showToast("این جفت با هم تطابق ندارد، دوباره تلاش کنید.");
            selectedLeftMatch = null;
          }
          renderApp();
        }
      });
    });

    const typedAnswerInput = document.getElementById("input-typed-answer");
    if (typedAnswerInput) typedAnswerInput.addEventListener("input", () => {
      typedAnswer = typedAnswerInput.value;
      const checkButton = document.getElementById("btn-check-answer");
      if (checkButton) checkButton.disabled = !typedAnswer.trim();
    });

    const btnRec = document.getElementById("btn-record-speech");
    if (btnRec) btnRec.addEventListener("click", startVoiceRecognition);

    const btnSkipSp = document.getElementById("btn-skip-speech");
    if (btnSkipSp) {
      btnSkipSp.addEventListener("click", () => {
        const lesson = findLessonById(activeLessonId);
        const ex = lesson?.exercises[exIndex];
        speechOutput = "";
        checkedAnswer = true;
        lastAnswerCorrect = false;
        renderApp();
      });
    }

    const btnCheck = document.getElementById("btn-check-answer");
    if (btnCheck) {
      btnCheck.addEventListener("click", () => {
        const lesson = findLessonById(activeLessonId);
        const ex = lesson?.exercises[exIndex];
        if (!ex) return;
        const ok = evaluateCurrentExercise(ex);
        checkedAnswer = true;
        lastAnswerCorrect = ok;
        const reviewWord = ex.wordId ? state.vocabulary.find((word) => word.id === ex.wordId) : null;
        if (ok) {
          correctCount += 1;
          if (reviewWord) {
            reviewWord.wrongCount = 0;
            reviewWord.reviewStage = Math.min(4, Number(reviewWord.reviewStage || 0) + 1);
            const intervals = [1, 3, 7, 14];
            reviewWord.nextReview = Date.now() + intervals[reviewWord.reviewStage - 1] * 24 * 60 * 60 * 1000;
          }
          triggerHaptic();
        } else {
          if (reviewWord) {
            reviewWord.wrongCount = Number(reviewWord.wrongCount || 0) + 1;
            reviewWord.reviewStage = 0;
            reviewWord.nextReview = Date.now() + 60 * 60 * 1000;
          }
          state.hearts = Math.max(0, state.hearts - 1);
          if (!state.lastHeartLostAt) state.lastHeartLostAt = Date.now();
          triggerHaptic();
          persistState();
        }
        renderApp();
      });
    }

    const btnNextEx = document.getElementById("btn-next-exercise");
    if (btnNextEx) {
      btnNextEx.addEventListener("click", () => {
        const lesson = findLessonById(activeLessonId);
        if (!lesson) return;
        if (exIndex < lesson.exercises.length - 1) {
          exIndex += 1;
          resetQuestionInputs();
          renderApp();
        } else {
          lessonPhase = "summary";
          renderApp();
        }
      });
    }

    const btnFinish = document.getElementById("btn-finish-lesson");
    if (btnFinish) {
      btnFinish.addEventListener("click", () => {
        const lesson = findLessonById(activeLessonId);
        if (lesson) {
          const accuracy = Math.round((correctCount / Math.max(1, lesson.exercises.length)) * 100);
          finalizeLessonProgress(lesson, accuracy, correctCount);
        }
        activeLessonId = null;
        const currentLevelLessons = getSelectedLessons(state.selectedLevel);
        const currentLevelComplete = currentLevelLessons.length > 0 && currentLevelLessons.every((item) => state.lessonProgress[item.id]?.completed);
        if (currentLevelComplete && !state.levelExamsPassed?.[state.selectedLevel]) {
          startLevelExam();
        }
        renderApp();
      });
    }

    document.querySelectorAll("[data-exam-option]").forEach((button) => {
      button.addEventListener("click", () => {
        if (!examChecked) {
          examSelected = button.getAttribute("data-exam-option");
          renderApp();
        }
      });
    });

    const examCheck = document.getElementById("btn-exam-check");
    if (examCheck) examCheck.addEventListener("click", () => {
      const question = examQuestions[examIndex];
      if (!question || !examSelected) return;
      examLastCorrect = examSelected === question.answer;
      if (examLastCorrect) examCorrect += 1;
      examChecked = true;
      renderApp();
    });

    const examNext = document.getElementById("btn-exam-next");
    if (examNext) examNext.addEventListener("click", () => {
      if (examIndex < 19) {
        examIndex += 1;
        examSelected = null;
        examChecked = false;
        examLastCorrect = false;
      } else {
        const passed = examCorrect >= 16;
        activeExam = false;
        examResult = { passed, score: examCorrect };
        if (passed) {
          state.levelExamsPassed = { ...(state.levelExamsPassed || {}), [examLevel]: true };
          promotionLevel = getNextLevel(examLevel);
          if (promotionLevel) {
            state.selectedLevel = promotionLevel;
            unlockSelectedStartingLesson(promotionLevel);
          }
          state.levelExamPassed = Boolean(state.levelExamsPassed.A0);
          persistState();
        }
      }
      renderApp();
    });

    const examResultAction = document.getElementById("btn-exam-result-action");
    if (examResultAction) examResultAction.addEventListener("click", () => {
      if (examResult?.passed) {
        examResult = null;
        promotionResult = true;
      } else {
        examResult = null;
        startLevelExam();
      }
      renderApp();
    });

    const startMedium = document.getElementById("btn-start-medium");
    if (startMedium) startMedium.addEventListener("click", () => {
      promotionResult = false;
      activeTab = "home";
      renderApp();
    });

    const btnRefill = document.getElementById("btn-refill-hearts");
    if (btnRefill) {
      btnRefill.addEventListener("click", () => {
        state.hearts = 5;
        state.lastHeartLostAt = 0;
        persistState();
        showToast("۵ قلب شما با موفقیت بازیابی شد!");
        renderApp();
      });
    }

    const startReviewPractice = document.getElementById("btn-start-review-practice");
    if (startReviewPractice) startReviewPractice.addEventListener("click", () => {
      const due = state.vocabulary.filter((w)=>(w.nextReview||0)<=Date.now()||(w.wrongCount||0)>0);
      const pool = due.length ? due : state.vocabulary;
      if (!pool.length) {
        showToast("ابتدا چند درس را کامل کن تا واژه‌ای برای مرور داشته باشی.");
        return;
      }
      reviewPracticeQuestions = [...pool].sort(()=>Math.random()-0.5).slice(0,10).map((word)=>{
        const options = [...new Set([word.fa,...pool.map((w)=>w.fa).filter((v)=>v!==word.fa)])].sort(()=>Math.random()-0.5).slice(0,4);
        if (!options.includes(word.fa)) options[0] = word.fa;
        return { prompt:word.en, answer:word.fa, options, wordId:word.id };
      });
      reviewPracticeIndex = 0;
      reviewPracticeSelected = null;
      reviewPracticeChecked = false;
      reviewPracticeCorrect = 0;
      reviewPracticeFinished = false;
      reviewPracticeMode = true;
      renderApp();
    });

    document.querySelectorAll("[data-review-option]").forEach((button)=>{
      button.addEventListener("click",()=>{
        if (reviewPracticeChecked) return;
        reviewPracticeSelected = button.getAttribute("data-review-option");
        renderApp();
      });
    });

    const reviewCheck = document.getElementById("btn-review-check");
    if (reviewCheck) reviewCheck.addEventListener("click",()=>{
      const q = reviewPracticeQuestions[reviewPracticeIndex];
      if (!q || !reviewPracticeSelected) return;
      reviewPracticeChecked = true;
      const word = state.vocabulary.find((w)=>w.id===q.wordId);
      if (reviewPracticeSelected===q.answer) {
        reviewPracticeCorrect += 1;
        if (word) {
          word.wrongCount = 0;
          word.reviewStage = Math.min(4,Number(word.reviewStage||0)+1);
          const intervals=[1,3,7,14];
          word.nextReview=Date.now()+intervals[word.reviewStage-1]*24*60*60*1000;
        }
        state.xp += 2;
      } else if (word) {
        word.wrongCount=Number(word.wrongCount||0)+1;
        word.reviewStage=0;
        word.nextReview=Date.now()+60*60*1000;
      }
      persistState();
      renderApp();
    });

    const reviewNext = document.getElementById("btn-review-next");
    if (reviewNext) reviewNext.addEventListener("click",()=>{
      if (reviewPracticeIndex < reviewPracticeQuestions.length-1) {
        reviewPracticeIndex += 1;
        reviewPracticeSelected = null;
        reviewPracticeChecked = false;
      } else {
        reviewPracticeFinished = true;
      }
      renderApp();
    });

    const closeReview = document.getElementById("btn-close-review-practice");
    if (closeReview) closeReview.addEventListener("click",()=>{
      reviewPracticeMode = false;
      reviewPracticeFinished = false;
      activeTab = "review";
      renderApp();
    });

    document.querySelectorAll("[data-rev-tab]").forEach((t) => {
      t.addEventListener("click", () => {
        reviewTab = t.getAttribute("data-rev-tab");
        renderApp();
      });
    });

    document.querySelectorAll("[data-fav-word]").forEach((b) => {
      b.addEventListener("click", () => {
        const id = b.getAttribute("data-fav-word");
        state.vocabulary = state.vocabulary.map((w) => (w.id === id ? { ...w, favorite: !w.favorite } : w));
        persistState();
        renderApp();
      });
    });

    const nickInput = document.getElementById("input-nickname");
    if (nickInput) {
      nickInput.addEventListener("change", () => {
        state.nickname = nickInput.value.trim() || "زبان‌آموز جغد";
        persistState();
        renderApp();
      });
    }

    ["sound", "haptics", "reminder"].forEach((k) => {
      const chk = document.getElementById(`toggle-${k}`);
      if (chk) {
        chk.addEventListener("change", () => {
          state.settings[k] = chk.checked;
          persistState();
        });
      }
    });

    const btnExport = document.getElementById("btn-export-json");
    if (btnExport) {
      btnExport.addEventListener("click", () => {
        const jsonText = JSON.stringify(state, null, 2);
        backupPreviewText = jsonText;
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(jsonText);
          }
        } catch (_) {}
        showToast("نسخه پشتیبان JSON آماده و کپی شد.");
        renderApp();
      });
    }

    const btnOpenReset = document.getElementById("btn-open-reset");
    if (btnOpenReset) {
      btnOpenReset.addEventListener("click", () => {
        showResetConfirm = true;
        renderApp();
      });
    }

    const btnCancelReset = document.getElementById("btn-cancel-reset");
    if (btnCancelReset) {
      btnCancelReset.addEventListener("click", () => {
        showResetConfirm = false;
        renderApp();
      });
    }

    const btnConfirmReset = document.getElementById("btn-confirm-reset");
    if (btnConfirmReset) {
      btnConfirmReset.addEventListener("click", () => {
        safeRemoveItem(STORAGE_KEY);
        state = createDefaultState();
        showResetConfirm = false;
        onboardingStep = 1;
        activeLessonId = null;
        backupPreviewText = "";
        showToast("تمامی پیشرفت‌ها بازنشانی شد.");
        renderApp();
      });
    }
  }

  renderApp();
})();
