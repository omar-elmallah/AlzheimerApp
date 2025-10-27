interface ChatRule {
    keywords: string[];
    answer: string;
}

const rules: ChatRule[] = [
    // English Rules
    {
        keywords: ["hello", "hi", "hey"],
        answer: "Hello! I am the Alzheimer's Assistant. How can I help you today? You can ask me about symptoms, daily tips, or medication."
    },
    {
        keywords: ["symptoms", "signs", "early signs"],
        answer: "Early signs of Alzheimer's often include memory loss that disrupts daily life, challenges in planning or solving problems, difficulty completing familiar tasks, confusion with time or place, and trouble understanding visual images."
    },
    {
        keywords: ["medication", "missed dose", "forgot medicine"],
        answer: "If you miss a dose, please consult the medication's instructions or contact your doctor or pharmacist. Do not take a double dose to make up for a missed one unless specifically instructed to do so."
    },
    {
        keywords: ["daily tips", "help memory", "improve memory"],
        answer: "To help with daily memory, try establishing a routine, keeping items in a designated place, using calendars or notebooks for reminders, and engaging in mentally stimulating activities like puzzles or reading."
    },
    {
        keywords: ["sad", "anxious", "depressed", "feeling down"],
        answer: "It's understandable to feel this way sometimes. Talking to a family member, a friend, or a healthcare professional can be very helpful. Gentle exercise, listening to music, or spending time in nature may also lift your spirits."
    },
    {
        keywords: ["confused", "how to handle confusion", "patient is confused"],
        answer: "When a person with Alzheimer's is confused, approach them calmly and reassuringly. Avoid arguing. You can gently remind them of the time, place, or what you are doing. Sometimes, redirecting their attention to a pleasant activity can help."
    },
    {
        keywords: ["communication", "talk to patient"],
        answer: "When communicating, speak slowly and clearly in a gentle tone. Use simple words and short sentences. Make eye contact and call them by name. Be patient and give them time to respond."
    },
    {
        keywords: ["activities", "what to do"],
        answer: "Engaging in simple, enjoyable activities can be very beneficial. Consider listening to music, looking at photo albums, gentle gardening, folding laundry, or going for a short walk together."
    },
    {
        keywords: ["sundowning", "agitated in evening"],
        answer: "Sundowning is increased confusion and agitation in the late afternoon and evening. To manage it, try to maintain a predictable routine, reduce noise and clutter, and encourage quiet activities like listening to calming music."
    },
    {
        keywords: ["safety", "safe home"],
        answer: "To make a home safer, ensure good lighting, remove tripping hazards like rugs, install grab bars in the bathroom, and lock away medications and dangerous items. An ID bracelet for the patient is also a good idea."
    },
    {
        keywords: ["who are you", "what are you"],
        answer: "I am a simple, rule-based assistant designed to provide helpful information for patients with Alzheimer's and their caregivers. I am not a doctor."
    },

    // Arabic Rules
    {
        keywords: ["مرحبا", "اهلا"],
        answer: "أهلاً بك! أنا مساعد مرضى الزهايمر. كيف يمكنني مساعدتك اليوم؟ يمكنك أن تسألني عن الأعراض أو النصائح اليومية أو الأدوية."
    },
    {
        keywords: ["اعراض", "علامات"],
        answer: "العلامات المبكرة لمرض الزهايمر غالبًا ما تشمل فقدان الذاكرة الذي يعطل الحياة اليومية، وصعوبات في التخطيط أو حل المشكلات، وصعوبة في إكمال المهام المألوفة، والارتباك بالزمان أو المكان، وصعوبة في فهم الصور المرئية."
    },
    {
        keywords: ["دواء", "نسيت الجرعة"],
        answer: "إذا نسيت تناول جرعة، يرجى مراجعة تعليمات الدواء أو الاتصال بطبيبك أو الصيدلي. لا تأخذ جرعة مضاعفة لتعويض الجرعة الفائتة إلا إذا طُلب منك ذلك على وجه التحديد."
    },
    {
        keywords: ["نصائح", "تقوية الذاكرة"],
        answer: "للمساعدة في الذاكرة اليومية، حاول إنشاء روتين، والاحتفاظ بالأشياء في مكان مخصص، واستخدام التقويمات أو دفاتر الملاحظات للتذكير، والمشاركة في أنشطة محفزة عقليًا مثل الألغاز أو القراءة."
    },
    {
        keywords: ["حزين", "قلق", "مكتئب"],
        answer: "من المفهوم أن تشعر بهذا أحيانًا. قد يكون من المفيد جدًا التحدث إلى أحد أفراد الأسرة أو صديق أو أخصائي رعاية صحية. كما أن ممارسة التمارين الرياضية الخفيفة أو الاستماع إلى الموسيقى أو قضاء الوقت في الطبيعة قد يحسن من معنوياتك."
    },
    {
        keywords: ["ارتباك", "كيفية التعامل مع الارتباك"],
        answer: "عندما يكون الشخص المصاب بمرض الزهايمر مرتبكًا، تعامل معه بهدوء وطمأنينة. تجنب الجدال. يمكنك تذكيره بلطف بالوقت أو المكان أو بما تفعله. في بعض الأحيان، يمكن أن يساعد تحويل انتباهه إلى نشاط ممتع."
    },
    {
        keywords: ["التواصل", "التحدث مع المريض"],
        answer: "عند التواصل، تحدث ببطء ووضوح وبنبرة لطيفة. استخدم كلمات بسيطة وجمل قصيرة. حافظ على التواصل البصري ونادِهم بأسمائهم. كن صبورًا وامنحهم وقتًا للرد."
    },
    {
        keywords: ["انشطة", "ماذا نفعل"],
        answer: "يمكن أن تكون المشاركة في أنشطة بسيطة وممتعة مفيدة جدًا. فكر في الاستماع إلى الموسيقى، أو مشاهدة ألبومات الصور، أو البستنة الخفيفة، أو طي الملابس، أو الذهاب في نزهة قصيرة معًا."
    },
    {
        keywords: ["امان", "بيت آمن"],
        answer: "لجعل المنزل أكثر أمانًا، تأكد من وجود إضاءة جيدة، وإزالة مخاطر التعثر مثل السجاد، وتركيب قضبان إمساك في الحمام، وإغلاق الأدوية والأشياء الخطرة. كما أن سوار الهوية للمريض فكرة جيدة أيضًا."
    },
    {
        keywords: ["من انت"],
        answer: "أنا مساعد بسيط قائم على القواعد ومصمم لتقديم معلومات مفيدة لمرضى الزهايمر ومقدمي الرعاية لهم. أنا لست طبيباً."
    }
];

export const chatbotKnowledge = {
    rules,
    fallback: {
        en: "I’m sorry, I don’t have information about that. For medical advice, please consult your doctor or a healthcare professional.",
        ar: "عذرًا، ليس لدي معلومات حول هذا الموضوع. للحصول على مشورة طبية، يرجى استشارة طبيبك أو أخصائي الرعاية الصحية.",
    }
};
