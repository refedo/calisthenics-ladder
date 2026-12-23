// English source text remains canonical for calculations, database fields and saved records.
// Arabic display translations only; never change persisted values.
const phrases = `
Home|الرئيسية
What's New|آخر التحديثات
Current version|الإصدار الحالي
Released|صدر في
Release history|سجل الإصدارات
Latest|الأحدث
New|جديد
Improved|تحسين
Fixed|إصلاح
Developed by|تطوير
Train|التمرين
Ranks|الترتيب
Log|السجل
Tests & body|الاختبارات والجسم
Overview|نظرة عامة
Dashboard|الرئيسية
Profile|الملف الشخصي
Progress|التقدم
Assessment|التقييم
Athlete Essentials|أساسيات الرياضي
Skills Roadmap|خارطة المهارات
Skills & strength assessment|تقييم المهارات والقوة
Training log|سجل التمارين
Training progress|تقدم التمارين
Training|التمارين
Programs|البرامج
Exercises|التمارين
Exercise library|مكتبة التمارين
Leaderboard|لوحة المتصدرين
Roadmap|خارطة الطريق
Tests|الاختبارات
Account|الحساب
Account & security|الحساب والأمان
Language|اللغة
English|الإنجليزية
Arabic|العربية
CALISTHENICS|كاليستنكس
LADDER|لادر
CALISTHENICS LADDER|كاليستنكس لادر
Measure.|قِس.
Master.|أتقن.
Climb.|ارتقِ.
Track what you can do today. Compete with who you were yesterday.|تابع قدراتك اليوم وتحدَّ نفسك بالأمس.
Join the ladder|انضم إلى كاليستنكس لادر
Welcome back|مرحباً بعودتك
Reset password|إعادة تعيين كلمة المرور
Your own record. Your next milestone.|سجلك الشخصي. هدفك القادم.
Display name|اسم العرض
Email|البريد الإلكتروني
Password|كلمة المرور
Create account|إنشاء حساب
Create an account|إنشاء حساب
Sign in|تسجيل الدخول
Sign out|تسجيل الخروج
Back to sign in|العودة إلى تسجيل الدخول
Forgot password?|نسيت كلمة المرور؟
Send reset link|إرسال رابط إعادة التعيين
Please wait…|يرجى الانتظار…
Explore demo|استكشف النسخة التجريبية
Demo mode|الوضع التجريبي
Demo records stay in this browser only. Your body measurements and detailed exercise records are private.|تبقى بيانات التجربة في هذا المتصفح فقط. قياسات جسمك وسجل تمارينك المفصل خاصان بك.
Supabase is not configured yet. Account creation requires a connected database. Preview the interface using demo mode.|لم يتم إعداد قاعدة البيانات بعد. يمكنك استكشاف التطبيق في الوضع التجريبي.
New athletes join the leaderboard by default with their display name, level and CI. You can opt out during setup or anytime in Ranks.|ينضم الرياضيون الجدد تلقائياً إلى لوحة المتصدرين باسم العرض والمستوى ومؤشر الكاليستنكس. يمكنك إلغاء المشاركة أثناء الإعداد أو في أي وقت من صفحة الترتيب.
Check your email to confirm your account, then sign in.|تحقق من بريدك الإلكتروني لتأكيد حسابك ثم سجل الدخول.
Check your email for the password reset link.|تحقق من بريدك الإلكتروني للحصول على رابط إعادة التعيين.
Enter a display name of at least two characters.|أدخل اسم عرض يتكون من حرفين على الأقل.
Continue with Google|المتابعة باستخدام Google
Continue with Apple|المتابعة باستخدام Apple
Continue with Facebook|المتابعة باستخدام Facebook
Or continue with email|أو تابع باستخدام البريد الإلكتروني
Social sign-in is not available yet.|تسجيل الدخول عبر الحسابات الاجتماعية غير متاح بعد.
This sign-in method is not configured yet. Please use email.|طريقة تسجيل الدخول هذه غير مفعلة بعد. يرجى استخدام البريد الإلكتروني.
Social sign-in was not completed. Please try again.|لم يكتمل تسجيل الدخول. حاول مرة أخرى.
Loading the ladder…|جارٍ تحميل التطبيق…
Loading your athlete profile…|جارٍ تحميل ملفك الرياضي…
Loading sessions…|جارٍ تحميل الجلسات…
Loading training programs…|جارٍ تحميل البرامج التدريبية…
Loading training results…|جارٍ تحميل نتائج التمارين…
Loading training results. Showing assessment results for now.|جارٍ تحميل نتائج التمارين. تُعرض نتائج التقييم حالياً.
Loading your training progress…|جارٍ تحميل تقدم تمارينك…
Choose a new password|اختر كلمة مرور جديدة
New password|كلمة مرور جديدة
Update password|تحديث كلمة المرور
Retry|إعادة المحاولة
Athlete|رياضي
Your account|حسابك
DEMO MODE · Sample data and local storage only — real accounts require Supabase.|الوضع التجريبي · بيانات نموذجية وتخزين محلي فقط؛ تتطلب الحسابات الحقيقية اتصالاً بقاعدة البيانات.
Hello,|مرحباً،
See where you stand and what to work on next.|تعرّف على مستواك وما ينبغي التركيز عليه تالياً.
assessment cycle|دورة التقييم
CALISTHENICS INDEX|مؤشر الكاليستنكس
Calisthenics Index|مؤشر الكاليستنكس
Not ranked|غير مصنف
Last tested|آخر اختبار
Complete your first assessment|أكمل تقييمك الأول
pts since previous recorded month|نقطة مقارنة بالشهر السابق المسجل
CI · self-reported|مؤشر الكاليستنكس · بيانات ذاتية
Qualification gate:|شرط التأهل:
PERFORMANCE BREAKDOWN|تفاصيل الأداء
Push strength|قوة الدفع
Pull strength|قوة السحب
Skills|المهارات
30% push · 30% pull · 40% skills|30% دفع · 30% سحب · 40% مهارات
Your next milestone|هدفك القادم
Skills Roadmap →|خارطة المهارات ←
Earn your first clean rep|أتقن أول تكرار صحيح
Start with a controlled regression for:|ابدأ بنسخة مبسطة يمكنك التحكم فيها من:
. Open the Foundation Ladder to log assisted practice and your first strict repetition.|. افتح سلم الأساسيات لتسجيل التمارين المساعدة وأول تكرار صحيح.
Foundation ladder|سلم الأساسيات
Foundation ladder →|سلم الأساسيات ←
Find a matching program →|ابحث عن برنامج مناسب ←
Start with the progression that matches your demonstrated ability.|ابدأ بالتدرج المناسب لقدرتك المثبتة.
Build the foundation first:|ابنِ الأساس أولاً:
All initial skill milestones achieved. Continue improving control and consistency.|تم تحقيق كل أهداف المهارات الأولية. واصل تحسين التحكم والاستمرارية.
Log your baseline to unlock a suggested roadmap.|سجل تقييمك الأولي لفتح خارطة طريق مقترحة.
Monthly check-in|المتابعة الشهرية
Log now →|سجل الآن ←
Strength & skills|القوة والمهارات
Body measurements|قياسات الجسم
Due this month|مستحق هذا الشهر
Recorded|مسجل
Tests can be spread over sessions. Record only clean, pain-free attempts.|يمكن توزيع الاختبارات على عدة جلسات. سجل المحاولات الصحيحة وغير المؤلمة فقط.
The ladder|سلم المستويات
100-point index|مؤشر من 100 نقطة
Beginner|مبتدئ
Novice|أساسي
Intermediate|متوسط
Advanced|متقدم
Expert|خبير
Elite|نخبة
Advanced ·|متقدم ·
Maintain Elite|حافظ على مستوى النخبة
Highest level|أعلى مستوى
Current level|المستوى الحالي
Current CI level|مستوى المؤشر الحالي
Next CI level|المستوى التالي للمؤشر
Target level|المستوى المستهدف
Next focus|التركيز التالي
NEXT LEVEL|المستوى التالي
NEXT MILESTONE|الهدف التالي
NEXT SKILL MILESTONE|المهارة المستهدفة التالية
Skill-specific milestones|أهداف المهارات المحددة
Your skills journey|رحلة مهاراتك
Your skills & benchmarks|مهاراتك ومعاييرك
All skills in a suggested progression|جميع المهارات بتسلسل مقترح
From frog hold to mastery. Tap a skill to explore its detailed ladder.|من ثبات الضفدع إلى الإتقان. اختر مهارة لاستكشاف تدرجها التفصيلي.
Skills can develop in parallel. Only recorded clean results count; a later achievement does not automatically mark earlier skills complete. Follow your foundation and individual skill ladders.|يمكن تطوير عدة مهارات بالتوازي. تُحتسب النتائج الصحيحة المسجلة فقط ولا يعني إنجاز مهارة متقدمة إكمال المهارات السابقة تلقائياً. اتبع سلم الأساسيات وتدرج كل مهارة.
Starting skill|المهارة الأولى
Explore next|استكشف التالية
Next recommended skill:|المهارة التالية المقترحة:
Next recommendation|التوصية التالية
All skills|كل المهارات
Skills unlocked|المهارات المحققة
Tracked skills achieved|المهارات المتقنة المسجلة
Milestone achieved|تم تحقيق الهدف
Milestone|هدف مرحلي
RECOMMENDED NEXT SKILL|المهارة التالية المقترحة
SELECTED SKILL|المهارة المختارة
SKILL UNLOCKED|مهارة محققة
EARLY SKILL MILESTONE|هدف مهارة أولي
Not tested|لم يُختبر
Not tested.|لم يُختبر.
Not assessed|لم يُقيّم
Not logged|لم يُسجل
Not set|غير محدد
Not specified|غير محدد
No baseline yet|لا يوجد تقييم أولي بعد
Best logged skill|أفضل مهارة مسجلة
Choose your skill|اختر مهارتك
Use recommendation|استخدم التوصية
Log assessment →|سجل التقييم ←
Log baseline|سجل التقييم الأولي
Log your baseline →|سجل تقييمك الأولي ←
Start with your baseline|ابدأ بتقييمك الأولي
Log your maximum clean reps and skill holds so your roadmap can identify the strength gaps and suggest your next skill.|سجل أكبر عدد من التكرارات الصحيحة وأطول مدة ثبات لتحديد جوانب القوة الناقصة واقتراح مهارتك القادمة.
Strength targets|أهداف القوة
Unlock target|هدف الإتقان
Practice:|التدريب:
Plan:|الخطة:
Goal:|الهدف:
Goal|الهدف
Next:|التالي:
Next milestone|الهدف التالي
AFTER FOUNDATION TARGETS|بعد أهداف الأساسيات
Your tested foundation targets are met. Practice the next suitable milestone with controlled technique.|لقد حققت أهداف الأساسيات المختبرة. تدرب على الهدف التالي المناسب بأسلوب متحكم به.
Your priority is the unmet strength targets. Use the easier variations where needed.|الأولوية لأهداف القوة التي لم تحققها. استخدم النسخ الأسهل عند الحاجة.
Work through the appropriate progression.|تدرب وفق التدرج المناسب.
Follow the stages; assisted work is preparation, not a strict achievement.|اتبع المراحل؛ التمارين المساعدة هي إعداد وليست إنجازاً صارماً.
Progress at your own pace.|تقدم وفق وتيرتك الخاصة.
Maintain your skills|حافظ على مهاراتك
Maintain the skill with comfortable practice. Choose a new skill above or follow the recommendation.|حافظ على المهارة بالممارسة المريحة. اختر مهارة جديدة أو اتبع التوصية.
Count only unassisted, strict form.|احتسب الأداء الصحيح دون مساعدة فقط.
First clean rep|أول تكرار صحيح
first reps|التكرارات الأولى
Build the foundation with controlled submaximal sets.|ابنِ الأساس بمجموعات متحكم بها دون أقصى جهد.
Your first clean rep is a milestone. Start with the variation you can control.|أول تكرار صحيح إنجاز. ابدأ بالنسخة التي يمكنك التحكم بها.
A banded rep, negative or hold is useful progress, but only one clean, unassisted full rep earns the first-rep milestone. If you already have it, you need not repeat easier steps.|التكرارات بمطاط المقاومة والنزول البطيء والثبات تقدم مفيد، لكن التكرار الكامل الصحيح دون مساعدة وحده يحقق الهدف الأول. إذا حققته فلا يلزم تكرار المراحل الأسهل.
Progress when the current variation is repeatable and pain-free. Assistance is training, not a strict skill unlock; no deadline is worth an injury.|تقدم عندما تستطيع تكرار النسخة الحالية دون ألم. المساعدة تدريب وليست إتقاناً كاملاً؛ لا يستحق أي موعد التعرض للإصابة.
Checks update from your actual best set or continuous hold in completed training exercises. Total reps and planned targets don't prove a milestone. Assisted and kipping results do not unlock strict skills; optional practice is not required. Earlier hold stages can be skipped when a harder hold is demonstrated. Muscle-up strength, pull-height and dip benchmarks are tracked independently.|تُحدّث الأهداف وفق أفضل مجموعة أو ثبات متواصل في التمارين المكتملة. مجموع التكرارات والأهداف المخططة لا يثبتان الإنجاز. الأداء بمساعدة أو زخم لا يحقق الإتقان الصارم. يمكن تجاوز مراحل الثبات الأسهل عند إثبات مرحلة أصعب. تُتابع معايير قوة الصعود فوق العقلة وارتفاع السحب والمتوازي بشكل مستقل.
Two-finger planche is an aspirational, expert-only feat, not a scored skill, required milestone or training prescription.|البلانش بإصبعين إنجاز استثنائي للخبراء وليس مهارة تدخل في المؤشر أو هدفاً إلزامياً أو وصفة تدريبية.
Two-finger planche is not a training target or CI unlock.|البلانش بإصبعين ليس هدفاً تدريبياً ولا يفتح مستوى في المؤشر.
It puts exceptional load on the fingers and is shown only as an aspirational mastery destination. Do not attempt it without qualified specialist guidance.|يضع حملاً استثنائياً على الأصابع ويُعرض بوصفه إنجاز إتقان طموحاً فقط. لا تحاول أداءه دون إشراف متخصص مؤهل.
Concept timeline|الجدول الزمني التصوري
Illustrative horizons from your first calisthenics session — not time between steps.|مدد توضيحية منذ أول جلسة كاليستنكس، وليست المدة بين المراحل.
These broad example ranges are not research-backed estimates or personal targets. Some athletes need substantially longer; some never achieve a full planche. Advance by control and comfort, not the calendar.|هذه نطاقات توضيحية واسعة وليست تقديرات علمية أو أهدافاً شخصية. يحتاج بعض الرياضيين وقتاً أطول بكثير وقد لا يحقق بعضهم البلانش الكامل. تقدم وفق التحكم والراحة لا التقويم.
Your next 4-week block|خطتك للأربعة أسابيع القادمة
Weeks 1–2|الأسبوعان 1–2
Week 3|الأسبوع 3
Week 4|الأسبوع 4
Four weeks is a review interval, not an unlock deadline. Record the actual full skill in training or assessment to unlock it. CI still uses your assessment results.|أربعة أسابيع فترة للمراجعة وليست موعداً إلزامياً للإتقان. سجل أداء المهارة الكاملة فعلياً في التدريب أو التقييم. يبقى المؤشر مبنياً على نتائج التقييم.
Fit this work into existing sessions rather than adding it on top of a full program.|ادمج هذا التدريب في جلساتك الحالية بدلاً من إضافته إلى برنامج كامل.
2 nonconsecutive days / week|يومان غير متتاليين أسبوعياً
If form and recovery are good, add a rep or a few seconds OR use a slightly harder variation.|إذا كان الأداء والتعافي جيدين، أضف تكراراً أو بضع ثوانٍ أو اختر نسخة أصعب قليلاً.
Recover, retest your clean maxima and review the roadmap. Repeat the block if gaps remain.|تعافَ وأعد اختبار أفضل أداء صحيح وراجع الخارطة. كرر المرحلة إذا بقيت فجوات.
General strength progression follows the|يتبع تدرج القوة العامة
Practice the easiest controlled skill progression.|تدرب على أسهل تدرج يمكنك التحكم به.
Focus on consistency and controlled technique.|ركز على الاستمرارية والأسلوب المتحكم به.
Training principles →|مبادئ التدريب ←
Hand injury risk ↗|مخاطر إصابة اليد ↗
Your current strength|قوتك الحالية
YOUR BASELINE · SELF-REPORTED|تقييمك الأولي · بيانات ذاتية
YOUR LONG-TERM GOAL|هدفك طويل المدى
Welcome to the ladder,|مرحباً بك في كاليستنكس لادر،
Find your starting point.|حدد نقطة انطلاقك.
Set your baseline and choose where you want to go.|حدد تقييمك الأولي والمستوى الذي ترغب في الوصول إليه.
Tell us about yourself,|أخبرنا عن نفسك،
Date of birth (optional)|تاريخ الميلاد (اختياري)
Age:|العمر:
Current weight (kg)|الوزن الحالي (كغ)
When did you start calisthenics?|متى بدأت ممارسة الكاليستنكس؟
I haven't started yet|لم أبدأ بعد
Would you like a training program?|هل ترغب في برنامج تدريبي؟
Yes, help me find a program|نعم، ساعدني في العثور على برنامج
No, I have my own plan|لا، لدي خطة خاصة
Help me find a program|ساعدني في إيجاد برنامج
I have my own plan|لدي خطة خاصة
Which level do you want to reach?|إلى أي مستوى تطمح؟
Choose an answer|اختر إجابة
Select your goal|حدد هدفك
Continue|متابعة
Back|رجوع
Submit & see my level|إرسال وعرض مستواي
Saving baseline…|جارٍ حفظ التقييم الأولي…
CI uses push, pull and skills; optional legs and core benchmarks are tracked separately. Your baseline and weight have been saved.|يستخدم المؤشر الدفع والسحب والمهارات، وتُتابع معايير الساقين والجذع الاختيارية بشكل منفصل. تم حفظ تقييمك الأولي ووزنك.
Go to dashboard|انتقل إلى الرئيسية
Find training programs|ابحث عن برامج تدريبية
Share my display name, level and CI on the leaderboard|مشاركة اسم العرض والمستوى والمؤشر في لوحة المتصدرين
Include my display name, level and CI on the leaderboard|إظهار اسم العرض والمستوى والمؤشر في لوحة المتصدرين
Date of birth, weight, personal preferences and individual test results remain private. You can change leaderboard visibility at any time.|يبقى تاريخ الميلاد والوزن والتفضيلات والنتائج الفردية خاصة بك. يمكنك تغيير ظهورك في الترتيب في أي وقت.
Enter your known maximum strict, clean repetitions in one set. One clean unassisted rep is a milestone. Enter 0 if you cannot yet perform it strictly; assisted, kipping and negative reps have separate milestones. Don't test through pain or guess.|أدخل أكبر عدد معروف من التكرارات الصحيحة في مجموعة واحدة. تكرار صحيح واحد دون مساعدة هو إنجاز. أدخل صفراً إذا لم تستطع أداءه بعد؛ للتكرارات المساعدة وبالزخم والنزول البطيء أهداف مستقلة. لا تخمّن أو تختبر مع وجود ألم.
Enter known unassisted full-position holds or strict repetitions. Set unmastered or untested skills to 0; this gives a conservative initial level. Advanced attempts are not required.|أدخل مدد الثبات الكامل أو التكرارات الصحيحة المعروفة دون مساعدة. ضع صفراً للمهارات غير المتقنة أو غير المختبرة للحصول على مستوى أولي متحفظ. لا تتطلب المحاولات المتقدمة.
Set remaining skills to 0|اضبط بقية المهارات على صفر
Enter only known strict freestanding results. For one-arm skills record your best side. Leave untested skills blank.|أدخل النتائج المعروفة للأداء الحر الصحيح فقط. في مهارات الذراع الواحدة سجل الجانب الأفضل. اترك المهارات غير المختبرة فارغة.
Leave untested movements blank. These track separate abilities, not CI points.|اترك الحركات غير المختبرة فارغة. تُتابع هذه القدرات بصورة مستقلة ولا تدخل في المؤشر.
Personal details|البيانات الشخصية
Calisthenics start date|تاريخ بدء الكاليستنكس
Leave empty if not started or unknown.|اتركه فارغاً إذا لم تبدأ أو كان التاريخ مجهولاً.
Training program preference|تفضيل البرنامج التدريبي
Save profile|حفظ الملف الشخصي
Unsaved changes|تغييرات غير محفوظة
Discard|تجاهل
Sign-in email|بريد تسجيل الدخول
New email address|عنوان البريد الإلكتروني الجديد
Change email|تغيير البريد
Request email change|طلب تغيير البريد
Reset securely using your sign-in email.|أعد التعيين بأمان باستخدام بريد تسجيل الدخول.
Requesting…|جارٍ إرسال الطلب…
Demo mode has no sign-in credentials. Your profile changes stay in this browser.|لا توجد بيانات دخول في الوضع التجريبي. تبقى تغييرات ملفك في هذا المتصفح.
Your date of birth, email, measurements and detailed training results remain private.|يبقى تاريخ ميلادك وبريدك وقياساتك ونتائج تدريبك التفصيلية خاصة بك.
Leaderboard privacy|خصوصية لوحة المتصدرين
Leaderboard visibility|الظهور في لوحة المتصدرين
Demo data is never published.|لا تُنشر بيانات التجربة مطلقاً.
Demo records are never published.|لا تُنشر سجلات التجربة مطلقاً.
Your display name and scores are shared with signed-in athletes.|يظهر اسم العرض ونتائجك للرياضيين المسجلين.
Your name and scores are hidden from the leaderboard.|اسمك ونتائجك مخفية من لوحة المتصدرين.
Manage in Profile →|إدارة من الملف الشخصي ←
All latest test results|أحدث نتائج الاختبارات
All recorded measurements|جميع القياسات المسجلة
New assessment|تقييم جديد
New check-in|متابعة جديدة
Edit latest|تعديل الأحدث
Update strength & skill test →|تحديث اختبار القوة والمهارات ←
View full test & measurement history →|عرض سجل الاختبارات والقياسات الكامل ←
No strength or skill tests recorded yet.|لم تُسجل اختبارات قوة أو مهارة بعد.
No body measurements recorded yet.|لم تُسجل قياسات جسم بعد.
Community ranking|ترتيب المجتمع
Overall CI|المؤشر العام
Monthly improvement|التحسن الشهري
Latest assessment from each opted-in athlete.|أحدث تقييم لكل رياضي اختار المشاركة.
Change in CI from the previous calendar month. Both months must be recorded.|تغير المؤشر عن الشهر السابق. يجب تسجيل الشهرين.
Rank|الترتيب
Level|المستوى
Change|التغير
Last test|آخر اختبار
Refresh|تحديث
Leaderboards require real accounts. Demo records are never published.|تتطلب لوحة المتصدرين حسابات حقيقية. لا تُنشر سجلات التجربة.
No qualifying athletes yet. Opt in and record an assessment to join.|لا يوجد رياضيون مؤهلون بعد. فعّل المشاركة وسجل تقييماً للانضمام.
Assessment date|تاريخ التقييم
Performance test|اختبار الأداء
Body check-in|متابعة الجسم
Date|التاريخ
A record exists for this date. Saving will update it.|يوجد سجل لهذا التاريخ. سيؤدي الحفظ إلى تحديثه.
Enter your best unassisted, strict repetitions or full-position hold. Assisted, kipping and negative variants have separate roadmap records. One clean rep counts; enter 0 if you cannot yet perform it strictly. Don't guess or test through pain. Use the same form each month.|أدخل أفضل عدد من التكرارات الصحيحة دون مساعدة أو مدة الثبات الكامل. للتمارين المساعدة وبالزخم والنزول البطيء سجلات مستقلة. احتسب التكرار الصحيح فقط؛ أدخل صفراً إذا لم تستطع أداءه بعد. لا تخمّن أو تختبر مع وجود ألم. استخدم الأسلوب نفسه كل شهر.
Strength · maximum clean repetitions|القوة · أقصى تكرارات صحيحة
Skills · strict full position|المهارات · الوضعية الكاملة الصحيحة
Set unmastered / untested skill fields to 0|اضبط المهارات غير المتقنة أو غير المختبرة على صفر
Advanced skills (optional)|المهارات المتقدمة (اختياري)
Only enter known clean freestanding results. For one-arm skills record your best side and practice both sides. Leave untested skills blank.|أدخل نتائج الأداء الحر الصحيح المعروفة فقط. في مهارات الذراع الواحدة سجل الجانب الأفضل وتدرب على الجانبين. اترك غير المختبر فارغاً.
Optional legs & core benchmarks|معايير الساقين والجذع الاختيارية
Record controlled, pain-free performance only. Leave untested benchmarks blank. These are separate endurance benchmarks and do not change your CI or leaderboard position.|سجل الأداء المتحكم به دون ألم فقط. اترك المعايير غير المختبرة فارغة. هذه معايير تحمل مستقلة لا تغير مؤشرك أو ترتيبك.
Optional and private. Fill in any measurements you have; leave unavailable readings blank.|اختيارية وخاصة. أدخل القياسات المتاحة واترك غير المتاح فارغاً.
Smart scale & weight|الميزان الذكي والوزن
· Auto|· تلقائي
BMI is calculated from weight and height. Enter total muscle mass in kg or total muscle percentage; the other value is calculated from weight. Use the same type of scale reading each time (not skeletal-only muscle percentage).|يُحسب مؤشر كتلة الجسم من الوزن والطول. أدخل إجمالي كتلة العضلات بالكيلوغرام أو نسبتها، وتُحسب القيمة الأخرى من الوزن. استخدم نوع قراءة الميزان نفسه كل مرة، وليس نسبة العضلات الهيكلية فقط.
Calculated body type|نوع الجسم المحسوب
Not enough data|بيانات غير كافية
A complete reading requires weight, height, body fat and either total muscle mass or total muscle percentage.|تتطلب القراءة الكاملة الوزن والطول ونسبة الدهون وإما كتلة العضلات الكلية أو نسبتها.
Tape measurements|قياسات شريط القياس
Measure circumference, not diameter, using the same tape placement each time.|قِس المحيط لا القطر، وضع الشريط في المكان نفسه كل مرة.
Save record|حفظ السجل
Update record|تحديث السجل
Saving…|جارٍ الحفظ…
Assessment saved. Your progress has been updated.|تم حفظ التقييم وتحديث تقدمك.
Enter at least one measurement.|أدخل قياساً واحداً على الأقل.
No recorded values yet.|لا توجد قيم مسجلة بعد.
Latest recorded value for this metric each month; missing months are not filled in.|أحدث قيمة مسجلة لهذا المقياس كل شهر، دون تعبئة الشهور المفقودة.
Monthly assessment evolution|تطور التقييم الشهري
Metric|المقياس
Performance history|سجل الأداء
Private body history|سجل الجسم الخاص
Body type|نوع الجسم
No assessments yet.|لا توجد تقييمات بعد.
No measurements yet.|لا توجد قياسات بعد.
Body composition|تكوين الجسم
Latest scale reading|أحدث قراءة للميزان
No scale measurements yet.|لا توجد قياسات ميزان بعد.
Calculated body composition matrix|مصفوفة تكوين الجسم المحسوبة
LAST CALCULATED BODY TYPE · V1|آخر نوع جسم محسوب · الإصدار 1
Body fat (%) ↑|دهون الجسم (%) ↑
Muscle mass index (kg/m²) →|مؤشر كتلة العضلات (كغ/م²) ←
Muscle mass index = BMI × total muscle percentage ÷ 100 (muscle kg / height²). The v1 bands are descriptive app-defined ranges, not clinical or age/sex-adjusted thresholds. No category is a health judgment, target or CI score.|مؤشر كتلة العضلات = مؤشر كتلة الجسم × نسبة العضلات الكلية ÷ 100 (كتلة العضلات ÷ مربع الطول). نطاقات الإصدار الأول وصفية يحددها التطبيق وليست معايير طبية أو معدلة حسب العمر والجنس. ليست أي فئة حكماً صحياً أو هدفاً أو درجة للمؤشر.
Enter weight, height, body fat and total muscle mass or percentage to calculate your matrix position.|أدخل الوزن والطول ونسبة الدهون وكتلة العضلات الكلية أو نسبتها لتحديد موقعك في المصفوفة.
Optional, private, self-reported scale estimates.|تقديرات ميزان ذاتية اختيارية وخاصة.
● Calculated|● محسوب
Private|خاص
Private; does not affect CI.|خاص؛ لا يؤثر على المؤشر.
Private; not used in your CI.|خاص؛ لا يدخل في مؤشر الكاليستنكس.
Log body check-in →|سجل قياسات الجسم ←
Training balance|توازن التمارين
Category performance|أداء الفئات
Training volume metric|مقياس حجم التدريب
Lifetime training volume|إجمالي حجم التدريب
Monthly training volume|حجم التدريب الشهري
Movement totals|إجمالي الحركات
All cumulative exercise and muscle-group totals are in Progress.|توجد جميع مجاميع التمارين والمجموعات العضلية في صفحة التقدم.
View progress →|عرض التقدم ←
Last 28 days|آخر 28 يوماً
Review your coverage:|راجع شمولية تمارينك:
Log at least three training days to identify potential coverage gaps.|سجل ثلاثة أيام تدريب على الأقل لتحديد الفجوات المحتملة.
No substantial gap flagged by the current rule; this does not mean workload or recovery is optimal.|لم تُرصد فجوة كبيرة وفق القاعدة الحالية، ولا يعني ذلك أن حجم التدريب أو التعافي مثالي.
These categories have substantially fewer logged training days. Consider including them in your routine if your goals and recovery allow.|لهذه الفئات أيام تدريب مسجلة أقل بكثير. ضعها ضمن روتينك إن سمحت أهدافك وقدرتك على التعافي.
Frequency is not muscle load or strength. Aerobic and other/warm-up/skill work are excluded from the four-category comparison.|التكرار الزمني ليس حملاً عضلياً أو قوة. تُستثنى تمارين اللياقة الهوائية والإحماء والمهارات والأخرى من مقارنة الفئات الأربع.
Push and pull use the current CI components. Legs and core are independent, provisional endurance benchmarks (50 controlled squat reps and 120 seconds plank = 100). These are not validated strength ratings or mandatory targets and do not affect CI or rankings.|يستخدم الدفع والسحب المكونات الحالية للمؤشر. الساقان والجذع معايير تحمل أولية مستقلة (50 قرفصاء متحكم بها و120 ثانية بلانك = 100). ليست مقاييس قوة معتمدة أو أهدافاً إلزامية ولا تؤثر على المؤشر أو الترتيب.
Each completed repetition is assigned to its recorded primary focus only, not every muscle involved. Aerobic distance and holds are separate.|يُنسب كل تكرار مكتمل إلى العضلة الأساسية المسجلة فقط وليس كل العضلات المشاركة. تُحسب مسافة اللياقة الهوائية والثبات بشكل منفصل.
Sum of confirmed repetitions logged in each month. Assessment scores are not added to these totals.|مجموع التكرارات المؤكدة المسجلة كل شهر، دون إضافة نتائج التقييم.
No confirmed repetitions yet.|لا توجد تكرارات مؤكدة بعد.
No training logs yet.|لا توجد سجلات تمارين بعد.
Training progress unavailable:|تقدم التمارين غير متاح:
Training log unavailable:|سجل التمارين غير متاح:
Training results unavailable|نتائج التمارين غير متاحة
Training results unavailable.|نتائج التمارين غير متاحة.
Training results unavailable; showing assessments only.|نتائج التمارين غير متاحة؛ تُعرض التقييمات فقط.
Training check-in|تسجيل جلسة التدريب
TODAY|اليوم
Today|اليوم
Use today|استخدم تاريخ اليوم
Previous month|الشهر السابق
Next month|الشهر التالي
Workout available|جلسة متاحة
ARCHIVED WORKOUT|جلسة مؤرشفة
Archived workouts unavailable:|الجلسات المؤرشفة غير متاحة:
Archived|مؤرشفة
Log original date|سجل بتاريخها الأصلي
Your team's historical workout. Check only what you actually performed; nothing is logged just by opening this date.|جلسة سابقة لفريقك. حدد فقط ما أديته بالفعل؛ لا يُسجل شيء بمجرد فتح التاريخ.
Tap a date with a workout symbol to open its archived checklist. Completion is based on your own check-in.|اضغط تاريخاً يحمل رمز التمرين لفتح قائمته المؤرشفة. يعتمد الإنجاز على تسجيلك الشخصي.
No workout recorded for this date. Add exercises below or reuse a previous session.|لا توجد جلسة مسجلة لهذا التاريخ. أضف تمارين أدناه أو أعد استخدام جلسة سابقة.
Reuse workout ·|إعادة استخدام جلسة ·
+ New session|+ جلسة جديدة
New session|جلسة جديدة
+ Add exercise|+ إضافة تمرين
Add exercise|إضافة تمرين
+ Custom movement|+ حركة مخصصة
Add workout|إضافة جلسة
Choose workout|اختر جلسة
Exercise|تمرين
Category|الفئة
Primary focus|العضلة الأساسية
Focus|التركيز
Planned target|الهدف المخطط
Actual total reps|إجمالي التكرارات الفعلية
Actual total reps (optional)|إجمالي التكرارات الفعلية (اختياري)
Actual sets (optional)|المجموعات الفعلية (اختياري)
Actual distance (m)|المسافة الفعلية (م)
Other actual details (optional)|تفاصيل فعلية أخرى (اختياري)
Custom exercise name|اسم التمرين المخصص
Choose movement|اختر الحركة
Search all exercises by name or skill|ابحث في كل التمارين بالاسم أو المهارة
matching exercises|تمارين مطابقة
No matching exercises. Try another name or choose a custom movement.|لا توجد تمارين مطابقة. جرب اسماً آخر أو اختر تمريناً مخصصاً.
Skills Roadmap exercise · record your best set or hold after adding it.|تمرين من خارطة المهارات · سجل أفضل مجموعة أو ثبات بعد إضافته.
Choose a movement to fill its category, focus and matching-level target. Review the target for this session; a movement without a matching-level target remains blank.|اختر حركة لتعبئة الفئة والعضلة الأساسية والهدف المناسب للمستوى. راجع هدف الجلسة؛ تبقى الحركة دون هدف مناسب فارغة.
Check exercise done to count|حدد التمرين مكتملاً لاحتسابه
Mark all done as performed|تحديد الجميع كمكتمل حسب الأداء
Checking done records your entered reps, or the exact planned total if you performed it as written. If form breaks down, enter only the clean reps you completed. Tap the actual reps or distance to change the result. For skill exercises, log your best clean set or hold separately to update Skills Roadmap.|يسجل تحديد الإنجاز التكرارات المدخلة أو المجموع المخطط إذا أديته كما هو. إذا تراجع الأداء، أدخل التكرارات الصحيحة فقط. اضغط التكرارات الفعلية أو المسافة لتغيير النتيجة. سجل أفضل مجموعة صحيحة أو ثبات في تمارين المهارة لتحديث الخارطة.
Changes saved automatically. Only your actual completed exercises should be checked.|تُحفظ التغييرات تلقائياً. حدد فقط التمارين التي أكملتها فعلياً.
Log your workout honestly. Prioritize clean reps, steady holds and consistency over higher numbers.|سجل تمرينك بصدق. قدّم التكرارات الصحيحة والثبات والاستمرارية على الأرقام الكبيرة.
Your training log is private.|سجل تدريبك خاص بك.
Clean form before counting reps|الأداء الصحيح قبل احتساب التكرارات
Clear|مسح
Edit|تعديل
Remove|إزالة
Edit exercise|تعديل التمرين
Close editor|إغلاق المحرر
Save|حفظ
Save changes|حفظ التغييرات
Cancel|إلغاء
Change actual|تعديل النتيجة الفعلية
Enter actual reps|أدخل التكرارات الفعلية
Enter actual distance|أدخل المسافة الفعلية
Maximum 50 exercises per session.|الحد الأقصى 50 تمريناً لكل جلسة.
Skills Roadmap result|نتيجة خارطة المهارات
Counts toward Skills Roadmap|يُحتسب ضمن خارطة المهارات
Log result|سجل النتيجة
Save result|احفظ النتيجة
Record one controlled set or continuous hold, not the session total.|سجل مجموعة واحدة متحكم بها أو ثباتاً متواصلاً، لا إجمالي الجلسة.
Record the band used in the exercise details; assisted results never count as strict.|سجل المطاط المستخدم في تفاصيل التمرين؛ لا تُحتسب النتائج المساعدة كأداء صارم.
Added weight (kg)|الوزن الإضافي (كغ)
Body weight at this set (kg)|وزن الجسم في هذه المجموعة (كغ)
Left|يسار
Right|يمين
Both sides are needed for bilateral milestones.|يلزم تسجيل الجانبين للأهداف الثنائية.
Record|سجل
Recorded skill|المهارة المسجلة
Recorded:|مسجل:
Recorded sets|المجموعات المسجلة
✓ Completed|✓ مكتمل
✓ First strict rep achieved|✓ تحقق أول تكرار صحيح
✓ Goal met|✓ تحقق الهدف
✓ Met|✓ تحقق
✓ Session accomplished!|✓ أُنجزت الجلسة!
✓ Unlocked|✓ تم الإتقان
Completed|مكتمل
In progress|قيد التقدم
Checking training records|التحقق من سجلات التمارين
All|الكل
All sessions|جميع الجلسات
All reps|كل التكرارات
Other|أخرى
General|عام
Aerobic|لياقة هوائية
Uncategorized|غير مصنف
Push|دفع
Pull|سحب
Legs|ساقان
Core|الجذع
Total reps across all sets|إجمالي التكرارات في جميع المجموعات
Reps|تكرارات
reps|تكرارات
sets|مجموعات
sec|ثانية
seconds|ثوانٍ
seconds per rep|ثوانٍ لكل تكرار
pts|نقطة
point|نقطة
points to go|نقطة متبقية
more point|نقطة إضافية
years old|سنة
years ·|سنوات ·
kg|كغ
cm|سم
m|م
km|كم
kg/m²|كغ/م²
kcal|سعرة حرارية
kcal/day|سعرة/يوم
index|مؤشر
s|ث
% BW|% من وزن الجسم
% body weight.|% من وزن الجسم.
burned (estimate)|محروقة (تقدير)
burned, estimated from your reps|محروقة تقديرياً وفق تكراراتك
actual reps|تكرارات فعلية
confirmed reps|تكرارات مؤكدة
recorded reps|تكرارات مسجلة
reps planned · enter actual|تكرارات مخططة · أدخل الفعلية
m actual|م فعلية
m planned · enter actual|م مخططة · أدخل الفعلية
completed exercises|تمارين مكتملة
exercises done|تمارين منجزة
milestones|أهداف مرحلية
skills|مهارات
unlocked|محققة
met|متحقق
not logged|غير مسجل
recorded.|مسجل.
usual training day, not logged|يوم تدريب معتاد، غير مسجل
completed entries are uncategorized.|السجلات المكتملة غير مصنفة.
completed non-aerobic entries have no numeric rep total.|التمارين المكتملة غير الهوائية ليس لها مجموع تكرارات رقمي.
reps have no category.|تكرارات غير مصنفة.
logged training days. Counts are based only on checked exercises; each has one primary category and focus.|أيام تدريب مسجلة. تُحسب التمارين المحددة فقط، ولكل منها فئة وعضلة أساسية واحدة.
of 4|من 4
in this session|في هذه الجلسة
to go|متبقية
each side|لكل جانب
Sat|السبت
Sun|الأحد
Mon|الاثنين
Tue|الثلاثاء
Wed|الأربعاء
Thu|الخميس
Fri|الجمعة
Saturday|السبت
Sunday|الأحد
Monday|الاثنين
Tuesday|الثلاثاء
Wednesday|الأربعاء
Thursday|الخميس
Friday|الجمعة
Sat / Mon / Wed|السبت / الاثنين / الأربعاء
Any day|أي يوم
Any training day|أي يوم تدريب
Choose program|اختر برنامجاً
Training programs|البرامج التدريبية
Choose a published session for your ability, then log your own completed work.|اختر جلسة منشورة تناسب قدراتك، ثم سجل ما أكملته بنفسك.
Your assessment is a starting suggestion, not clearance for every exercise. Choose controlled movements, adjust for experience and recovery, and skip painful movements. Expert archive targets describe prior workouts, not beginner prescriptions.|تقييمك اقتراح للبداية وليس تصريحاً لكل تمرين. اختر حركات متحكماً بها، وعدلها وفق خبرتك وتعافيك، وتجنب الحركات المؤلمة. تصف أهداف أرشيف الخبراء جلسات سابقة وليست وصفة للمبتدئين.
Collection|المجموعة
Session|الجلسة
Session templates|قوالب الجلسات
SELECTED SESSION|الجلسة المختارة
Title|العنوان
Status|الحالة
Draft|مسودة
Published|منشور
Unavailable|غير متاح
View exercises|عرض التمارين
Hide exercises|إخفاء التمارين
Exercises and planned targets|التمارين والأهداف المخططة
Add session to training log →|إضافة الجلسة إلى سجل التمارين ←
← Back to sessions|→ العودة إلى الجلسات
Add the planned checklist to|إضافة القائمة المخططة إلى
. Existing items will be kept and planned targets will not be counted as actual results.|. ستُحفظ العناصر الحالية ولن تُحتسب الأهداف المخططة نتائج فعلية.
No published sessions for this selection. Try another level or collection; a program manager can add a suitable variant.|لا توجد جلسات منشورة لهذا الاختيار. جرّب مستوى أو مجموعة أخرى؛ يمكن لمدير البرامج إضافة نسخة مناسبة.
Manage|إدارة
Manage programs|إدارة البرامج
Program manager|مدير البرامج
Create sessions, review imported workouts and publish level-specific variants. Drafts are visible only to program managers.|أنشئ جلسات وراجع التمارين المستوردة وانشر نسخاً مخصصة للمستويات. تظهر المسودات لمديري البرامج فقط.
Create level variant|إنشاء نسخة لمستوى
Save draft|حفظ كمسودة
Save & publish|حفظ ونشر
Publish to signed-in athletes after reviewing movement choices and targets|النشر للرياضيين المسجلين بعد مراجعة الحركات والأهداف
Import session templates (.json)|استيراد قوالب الجلسات (.json)
Import drafts|استيراد المسودات
Nothing is published or logged as completed.|لم يُنشر شيء أو يسجل كمكتمل.
Original date (optional)|التاريخ الأصلي (اختياري)
Suggested weekday|اليوم المقترح من الأسبوع
Suggested starting session|الجلسة المقترحة للبداية
Session notes / source uncertainty|ملاحظات الجلسة / موثوقية المصدر
Block / circuit|المجموعة / الدائرة
Templates ready for draft import.|قوالب جاهزة للاستيراد كمسودات.
Name, category or focus|الاسم أو الفئة أو العضلة
Search|بحث
Search exercise|ابحث عن تمرين
Session or exercise|جلسة أو تمرين
e.g. AMRAP 12 min|مثال: أكبر عدد خلال 12 دقيقة
e.g. 10-sec hold, light band, 3-3-3 tempo|مثال: ثبات 10 ثوانٍ، مطاط خفيف، إيقاع 3-3-3
e.g. 3|مثال: 3
Adjust or regress any movement you cannot perform comfortably. Rest 2–3 minutes between demanding sets and stop before form breaks down. Advanced skills require a safe setup and appropriate coaching.|عدّل أو بسّط أي حركة لا تستطيع أداءها براحة. استرح 2–3 دقائق بين المجموعات الصعبة وتوقف قبل تراجع الأسلوب. تتطلب المهارات المتقدمة تجهيزاً آمناً وإشرافاً مناسباً.
Open navigation menu|فتح قائمة التنقل
Close navigation menu|إغلاق قائمة التنقل
Quick navigation|تنقل سريع
Athlete Essentials →|أساسيات الرياضي ←
Train with purpose. Climb with patience.|تدرب بهدف. ارتقِ بصبر.
A gradual warm-up, consistent training, clean technique, patience, recovery and good nutrition work together. Your goal is sustainable strength, not just more reps.|الإحماء التدريجي والتدريب المنتظم والأسلوب الصحيح والصبر والتعافي والتغذية الجيدة تعمل معاً. هدفك قوة مستدامة، لا مجرد تكرارات أكثر.
Training log →|سجل التمارين ←
Build the habit|كوّن العادة
Understand tempo (seconds per phase)|افهم الإيقاع (الثواني لكل مرحلة)
Read the numbers as lowering → pause → lifting. The examples below illustrate control, not a progression schedule.|اقرأ الأرقام بالترتيب: النزول ثم التوقف ثم الصعود. الأمثلة توضح التحكم وليست جدولاً للتدرج.
Controlled|متحكم به
More demanding|أكثر صعوبة
Advanced example · optional|مثال متقدم · اختياري
Lower|النزول
Pause|التوقف
Lift|الصعود
Choose an easier variation or a shorter tempo as needed. A 10-10-10 rep is not a requirement; avoid prolonged, maximal effort and keep breathing. Progress only while form stays controlled.|اختر نسخة أسهل أو إيقاعاً أقصر عند الحاجة. التكرار بإيقاع 10-10-10 ليس شرطاً؛ تجنب الجهد الأقصى المطول وحافظ على التنفس. تقدم فقط مع بقاء الأسلوب متحكماً به.
Make it part of your routine|اجعلها جزءاً من روتينك
Training days|أيام التدريب
Rest days|أيام الراحة
Arrive rested and fueled. Warm up gradually, prioritize good form, and eat and drink after your session.|احضر مستريحاً ومعك طاقة كافية. أحمِ جسمك تدريجياً وأعطِ الأولوية للأسلوب الصحيح، وتناول الطعام والسوائل بعد الجلسة.
Keep eating regular meals, stay hydrated, and maintain your sleep routine. Light, comfortable movement is optional.|حافظ على الوجبات المنتظمة والترطيب وروتين النوم. الحركة الخفيفة المريحة اختيارية.
These are general habits, not a personalized health or nutrition plan. Seek professional advice for persistent pain, fatigue, sleep problems or nutrition concerns.|هذه عادات عامة وليست خطة صحية أو غذائية شخصية. اطلب مشورة مختص عند استمرار الألم أو التعب أو مشكلات النوم أو التغذية.
`;
export const AR:Record<string,string>=Object.fromEntries(phrases.trim().split('\n').map(line=>line.split('|',2)).filter(x=>x.length===2).map(([en,ar])=>[en.toLowerCase(),ar]));

const terms = `
Push-ups|تمرين الضغط
Push-up|تمرين الضغط
Pull-ups|العقلة
Pull-up|العقلة
Chin-ups|العقلة بقبضة معكوسة
Chin-up|العقلة بقبضة معكوسة
Dips|المتوازي
Dip|المتوازي
Diamond push-ups|الضغط الماسي
Bike push-ups|ضغط البايك
Bike push-up|ضغط البايك
Handstand|الوقوف على اليدين
Muscle-up|الصعود فوق العقلة (ماسل أب)
Front lever|فرونت ليفر
Back lever|باك ليفر
L-sit|ثبات L-sit
Human flag|العلم البشري
Planche|بلانش
Handstand push-up|ضغط الوقوف على اليدين
One-arm pull-up|العقلة بذراع واحدة
One-arm handstand hold|الثبات على يد واحدة
Weight|الوزن
Height|الطول
Body fat|دهون الجسم
Muscle mass|كتلة العضلات
Muscle percentage|نسبة العضلات
Body water|ماء الجسم
Visceral fat|الدهون الحشوية
Bone mass|كتلة العظام
BMR|معدل الأيض الأساسي
BMI|مؤشر كتلة الجسم
Protein|البروتين
Subcutaneous fat|الدهون تحت الجلد
Fat level|مستوى الدهون
Waist|الخصر
Chest|الصدر
Thigh|الفخذ
Forearm|الساعد
Upper arm|العضد
Higher fat|دهون مرتفعة
Mid fat|دهون متوسطة
Lower fat|دهون منخفضة
Lower muscle index|مؤشر عضلات منخفض
Mid muscle index|مؤشر عضلات متوسط
Higher muscle index|مؤشر عضلات مرتفع
Controlled bodyweight squats|قرفصاء بوزن الجسم متحكم بها
Front plank|بلانك أمامي
Squat|القرفصاء
Squats|القرفصاء
Plank|بلانك
Ski erg|جهاز التزلج
Row erg|جهاز التجديف
Running|الجري
Upper chest|أعلى الصدر
Lower chest|أسفل الصدر
Shoulders|الأكتاف
Triceps|العضلة ثلاثية الرؤوس
Lats|العضلة الظهرية العريضة
Upper back|أعلى الظهر
Rear shoulders|الأكتاف الخلفية
Biceps|العضلة ذات الرأسين
Forearms|السواعد
Quads|العضلة رباعية الرؤوس
Hamstrings|عضلات الفخذ الخلفية
Glutes|العضلات الألوية
Calves|عضلات الساق الخلفية
Abdominals|عضلات البطن
Obliques|عضلات البطن الجانبية
Lower back|أسفل الظهر
Mobility|المرونة الحركية
Skill practice|تدريب المهارة
Skill technique|أسلوب المهارة
Conditioning|التهيئة البدنية
Foundation|الأساسيات
Build strength|بناء القوة
Push-up variants|أنواع الضغط
Pull-up variants|أنواع العقلة
Chin-up variants|أنواع العقلة المعكوسة
Dip variants|أنواع المتوازي
Warm-up|الإحماء
Recovery|التعافي
Sleep|النوم
Food & hydration|التغذية والترطيب
Consistency, patience & discipline|الاستمرارية والصبر والانضباط
Clean form|الأداء الصحيح
Negatives, holds & tempo|النزول البطيء والثبات والإيقاع
Progression & injury avoidance|التدرج وتجنب الإصابات
Prepare before you perform|استعد قبل الأداء
Adapt between sessions|تعافَ بين الجلسات
Recharge for better performance|استعد طاقتك لأداء أفضل
Fuel your strength|غذِّ قوتك
Show up, then build slowly|التزم ثم تطور تدريجياً
Quality before quantity|الجودة قبل الكمية
Control every part of the movement|تحكم في كل جزء من الحركة
Climb the ladder without rushing|ارتقِ في السلم دون استعجال
A gradual warm-up raises muscle temperature and prepares your body for the movements ahead. Rehearsing an easier version of the skill can improve readiness and control before loading your joints and muscles harder. Warming up helps manage risk; it cannot guarantee injury prevention.|يرفع الإحماء التدريجي حرارة العضلات ويهيئ الجسم للحركات القادمة. تساعد ممارسة نسخة أسهل من المهارة على تحسين الجاهزية والتحكم قبل زيادة الحمل على المفاصل والعضلات. يساعد الإحماء في إدارة المخاطر ولا يضمن منع الإصابات.
Start with 5 minutes of easy movement: brisk walking, gentle cycling or easy rowing. Increase your effort gradually without tiring yourself out.|ابدأ بخمس دقائق من الحركة الخفيفة مثل المشي السريع أو ركوب الدراجة أو التجديف الخفيف. زد الجهد تدريجياً دون إرهاق نفسك.
Spend a few minutes on controlled, pain-free dynamic mobility. Prepare wrists, elbows and shoulders for upper-body work, and hips, knees and ankles for leg training. Avoid bouncing or forcing stretches.|خصص بضع دقائق لحركة ديناميكية متحكم بها دون ألم. جهز الرسغين والمرفقين والكتفين لتمارين الجزء العلوي، والوركين والركبتين والكاحلين لتمارين الساقين. تجنب الارتداد أو الشد القسري.
Rehearse your planned movements with easy, low-effort sets. Examples: supported wrist rocks and scapular push-ups before planche or handstand work; supported scapular pulls or band-assisted pull-ups before levers and muscle-ups; easy squats before harder leg work.|تمرن على الحركات المخططة بمجموعات سهلة منخفضة الجهد. مثل تحريك الرسغين مع دعم وتمارين الضغط بلوحي الكتف قبل البلانش أو الوقوف على اليدين، والسحب بلوحي الكتف أو العقلة بمطاط المقاومة قبل الليفر والماسل أب، والقرفصاء السهلة قبل تمارين الساقين الصعبة.
Allow roughly 10–15 minutes as a starting example, longer if needed. Begin harder skills only when you feel ready and in control. Stop or regress painful movements; do not attempt max holds or reps while cold.|خصص نحو 10–15 دقيقة كبداية أو أكثر عند الحاجة. ابدأ المهارات الأصعب فقط عندما تشعر بالجاهزية والتحكم. أوقف الحركات المؤلمة أو بسّطها، ولا تختبر أقصى ثبات أو تكرارات قبل الإحماء.
Warm up before every strength or skill session. Start easy, prepare your joints and rehearse the movement before loading it harder.|أحمِ جسمك قبل كل جلسة قوة أو مهارات. ابدأ بسهولة وجهز مفاصلك وتدرب على الحركة قبل زيادة الحمل.
Strength and skill improve when training is balanced with time to recover. Repeated hard sessions without enough rest can compromise form and performance.|تتحسن القوة والمهارة عند موازنة التدريب مع وقت التعافي. قد تؤثر الجلسات الصعبة المتكررة دون راحة كافية على الأسلوب والأداء.
Leave a rest day between hard strength sessions for the same muscle groups.|اترك يوم راحة بين جلسات القوة الصعبة للمجموعات العضلية نفسها.
Use easy walking or gentle, pain-free mobility on lighter days.|مارس المشي الخفيف أو الحركة اللطيفة غير المؤلمة في الأيام الأخف.
Reduce the difficulty or volume if fatigue is affecting your technique. Stop movements that cause pain.|اخفض الصعوبة أو حجم التدريب إن أثر التعب على أسلوبك. أوقف الحركات التي تسبب الألم.
Give heavily trained muscle groups a rest day before loading them hard again.|امنح العضلات التي تدربت بقوة يوم راحة قبل تحميلها بقوة مجدداً.
Restful sleep supports attention, coordination and overall health. These matter when practicing demanding movements such as handstands and levers.|يدعم النوم المريح الانتباه والتناسق والصحة العامة. وهي مهمة للحركات الصعبة مثل الوقوف على اليدين والليفر.
Adults aged 18–60 generally need at least 7 hours a night; teens aged 13–17 need 8–10 hours.|يحتاج البالغون من 18 إلى 60 سنة عادة إلى 7 ساعات نوم على الأقل، والمراهقون من 13 إلى 17 سنة إلى 8–10 ساعات.
Keep your bedtime and wake-up time consistent, including rest days.|حافظ على مواعيد نوم واستيقاظ منتظمة بما في ذلك أيام الراحة.
Choose a cool, quiet room and avoid caffeine late in the day.|اختر غرفة باردة وهادئة وتجنب الكافيين في وقت متأخر من اليوم.
Protect your sleep tonight: choose a consistent bedtime and wind down before it.|احرص على نومك الليلة: حدد موعداً ثابتاً للنوم واسترخِ قبله.
Enough food supplies the energy for training and recovery. Carbohydrates help fuel exercise, protein supports muscle repair, and fluids replace water lost through sweat.|يوفر الغذاء الكافي الطاقة للتدريب والتعافي. تساعد الكربوهيدرات في توفير الطاقة والبروتين في ترميم العضلات والسوائل في تعويض الماء المفقود بالعرق.
Eat regular, balanced meals with carbohydrates, protein, healthy fats, vegetables and fruit.|تناول وجبات متوازنة منتظمة تشمل الكربوهيدرات والبروتين والدهون الصحية والخضراوات والفواكه.
Refuel after training with a meal or snack that includes carbohydrates and protein.|استعد طاقتك بعد التدريب بوجبة أو وجبة خفيفة تحتوي على الكربوهيدرات والبروتين.
Drink fluids throughout the day and around training, especially in hot conditions.|اشرب السوائل على مدار اليوم وأثناء فترة التدريب، خصوصاً في الأجواء الحارة.
Have food and fluids ready after training so you can refuel and rehydrate.|جهز الطعام والسوائل لما بعد التدريب لتعويض الطاقة والترطيب.
Progress is built by repeatable training over time. Discipline means following a sustainable plan, including recovery, rather than forcing a new skill every session.|يُبنى التقدم بالتدريب القابل للتكرار مع الوقت. الانضباط يعني اتباع خطة مستدامة تشمل التعافي لا إجبار نفسك على مهارة جديدة في كل جلسة.
Choose a realistic weekly schedule. A shorter, controlled session is better than repeatedly skipping an unsustainable plan.|اختر جدولاً أسبوعياً واقعياً. الجلسة الأقصر المتحكم بها أفضل من تجاوز خطة غير مستدامة مراراً.
Track one small improvement: cleaner technique, one more controlled rep, or a steadier hold.|تابع تحسناً صغيراً: أسلوباً أنظف أو تكراراً متحكماً به إضافياً أو ثباتاً أفضل.
Expect plateaus. Keep the current progression until it is repeatable and comfortable; there is no deadline for an unlock.|توقع فترات ثبات المستوى. حافظ على التدرج الحالي حتى يصبح قابلاً للتكرار ومريحاً؛ لا يوجد موعد إلزامي للإتقان.
Show up consistently. A steady, repeatable session matters more than a personal record today.|التزم بالحضور. جلسة مستقرة قابلة للتكرار أهم من رقم شخصي جديد اليوم.
A controlled rep with a consistent, pain-free range of motion is more meaningful than a larger count with swinging, bouncing or shortened range. Good technique also helps manage injury risk.|التكرار المتحكم به ضمن مدى حركة ثابت وغير مؤلم أهم من عدد أكبر مع التأرجح أو الارتداد أو المدى المختصر. يساعد الأسلوب الجيد أيضاً في إدارة مخاطر الإصابة.
Count only repetitions that meet the movement standard. Stop a set when control or range deteriorates.|احتسب فقط التكرارات المطابقة لمعيار الحركة. أوقف المجموعة عند تراجع التحكم أو المدى.
Use an easier variation, a stable support or a suitable band when you cannot perform the full movement cleanly.|استخدم نسخة أسهل أو دعماً ثابتاً أو مطاطاً مناسباً عندما لا تستطيع أداء الحركة كاملة بشكل صحيح.
Ask a coach to review technique or film a set for your own review. One honest first rep is worth celebrating.|اطلب من مدرب مراجعة أسلوبك أو صور مجموعة لمراجعتها بنفسك. أول تكرار صحيح يستحق الاحتفال.
One clean rep beats ten rushed reps. Stop counting when form breaks down.|تكرار صحيح أفضل من عشرة متسرعة. توقف عن الاحتساب عند تراجع الأسلوب.
Negatives emphasize the lowering phase, isometric holds develop control in a position, and tempo makes each phase deliberate. These are useful tools, not mandatory or superior methods for everyone.|يركز النزول البطيء على مرحلة الهبوط، ويطور الثبات التحكم في الوضعية، ويجعل الإيقاع كل مرحلة مقصودة. أدوات مفيدة وليست إلزامية أو أفضل للجميع.
Negatives: use safe assistance to start and lower slowly through a comfortable range. Start with an easier variation; do not drop or force maximal negatives.|النزول البطيء: استخدم مساعدة آمنة للبداية وانزل ببطء ضمن مدى مريح. ابدأ بنسخة أسهل ولا تسقط أو تجبر نفسك على أقصى جهد.
Isometric (ISO): hold a stable position without movement while breathing normally, e.g. a supported tuck or top-of-pull-up hold.|الثبات العضلي: حافظ على وضعية مستقرة دون حركة مع تنفس طبيعي، مثل ثبات التكور مع دعم أو الثبات أعلى العقلة.
Tempo: use a manageable variation for controlled lowering, pause and lifting. Begin with shorter durations; longer tempos are optional and much more demanding.|الإيقاع: استخدم نسخة مناسبة للنزول والتوقف والصعود بتحكم. ابدأ بمدد أقصر؛ المدد الأطول اختيارية وأكثر صعوبة.
Try a controlled negative or a brief stable hold on a movement you already perform comfortably.|جرّب نزولاً بطيئاً متحكماً به أو ثباتاً قصيراً في حركة تؤديها براحة.
Harder leverage and advanced skills increase demands on joints and tissues. Gradual progression, adequate rest and suitable technique help reduce avoidable risk; no progression guarantees injury prevention.|تزيد الرافعات الأصعب والمهارات المتقدمة الحمل على المفاصل والأنسجة. يساعد التدرج والراحة الكافية والأسلوب المناسب في خفض المخاطر الممكن تجنبها؛ ولا يضمن أي تدرج منع الإصابة.
Warm up gradually and practice the easiest controlled version. Increase only one challenge at a time.|أحمِ جسمك تدريجياً وتدرب على أسهل نسخة متحكم بها. زد تحدياً واحداً فقط في كل مرة.
Use intact, correctly rated bands and secure anchors, with appropriate supervision for advanced skills. Reduce assistance only when control is repeatable.|استخدم مطاط مقاومة سليماً ومناسباً ومثبتاً بأمان مع إشراف مناسب للمهارات المتقدمة. قلل المساعدة فقط عندما يصبح التحكم قابلاً للتكرار.
Never force a painful range or practice through sharp pain. Regress when form fails, and seek qualified care for persistent pain or injury.|لا تجبر نفسك على مدى مؤلم ولا تتدرب مع ألم حاد. بسّط الحركة عند تراجع الأسلوب واطلب رعاية مؤهلة للألم المستمر أو الإصابة.
Do not rush the next rung. Earn it with repeatable, controlled, pain-free practice.|لا تستعجل الدرجة التالية. حققها بممارسة قابلة للتكرار ومتحكم بها وغير مؤلمة.
Sports Medicine · General and specific warm-ups|Sports Medicine · الإحماء العام والمتخصص
Mayo Clinic · Strength training|Mayo Clinic · تدريب القوة
CDC · About sleep|CDC · حول النوم
USADA · Fueling for performance|USADA · التغذية للأداء
ACSM · Resistance training guidance|ACSM · إرشادات تدريب المقاومة
Mayo Clinic · Proper strength-training technique|Mayo Clinic · الأسلوب الصحيح لتدريب القوة
ACSM resistance training guidance|إرشادات ACSM لتدريب المقاومة
Frog hold|ثبات الضفدع
Frog stand|وقفة الضفدع
Planche lean|ميل البلانش
Full planche|بلانش كامل
Two-finger planche|بلانش بإصبعين
Aspirational mastery|إتقان طموح
Seated compression|ضغط الجذع أثناء الجلوس
Seated leg lifts|رفع الساقين جلوساً
Supported tuck sit|ثبات التكور مع دعم
Supported tuck|تكور مع دعم
Band-assisted|بمطاط المقاومة
Band-assisted tuck|تكور بمطاط المقاومة
Tuck|تكور
Advanced tuck|تكور متقدم
Band-assisted advanced tuck|تكور متقدم بمطاط المقاومة
Band-assisted tuck L-sit|ثبات L-sit متكور بمطاط المقاومة
Tuck L-sit|ثبات L-sit متكور
One-leg L-sit|ثبات L-sit بساق واحدة
Band-assisted one-leg L-sit|ثبات L-sit بساق واحدة بمطاط المقاومة
Band-assisted L-sit|ثبات L-sit بمطاط المقاومة
Full L-sit|ثبات L-sit كامل
Wall-facing hold|ثبات مواجه للحائط
Wall-facing handstand hold|ثبات الوقوف على اليدين مواجهاً للحائط
Wall handstand hold|ثبات الوقوف على اليدين على الحائط
Wall balance drills|تمارين التوازن على الحائط
Wall balance (heel pulls)|توازن الحائط (سحب الكعبين)
Freestanding attempts|محاولات الوقوف الحر
Freestanding handstand|الوقوف الحر على اليدين
Controlled freestanding hold|ثبات حر متحكم به
Controlled handstand|وقوف على اليدين متحكم به
Strict pull-up foundation|أساس العقلة الصحيحة
Weighted pull-ups|العقلة بأوزان إضافية
Clean weighted pull-ups|عقلة صحيحة بأوزان إضافية
Band-assisted chest-to-bar high pull|سحب عالٍ حتى الصدر بمطاط المقاومة
Band-assisted high pull-ups|عقلة عالية بمطاط المقاومة
Band-assisted chest-to-bar pull-ups|عقلة حتى الصدر بمطاط المقاومة
Band-assisted chest to bar pull-ups|عقلة حتى الصدر بمطاط المقاومة
Strict chest-to-bar high pull|سحب عالٍ صحيح حتى الصدر
High pull-ups|عقلة عالية
Chest-to-bar pull-ups|عقلة حتى الصدر
Explosive high pull-ups|عقلة عالية انفجارية
Straight-bar support and dip|ثبات ومتوازي على العقلة
Straight bar dips|متوازي على العقلة
Straight-bar dip|متوازي على العقلة
Assisted transition|انتقال بمساعدة
Muscle-up transition drill|تمرين انتقال الماسل أب
Band-assisted muscle-up|ماسل أب بمطاط المقاومة
Kipping muscle-up|ماسل أب بالزخم
Kipping muscle-up (optional)|ماسل أب بالزخم (اختياري)
Strict muscle-up|ماسل أب صحيح
Strict bar muscle-up|ماسل أب صحيح على العقلة
Clean muscle-up|ماسل أب صحيح
Kipping is optional, not a strict repetition.|الأداء بالزخم اختياري وليس تكراراً صحيحاً صارماً.
Optional · momentum|اختياري · بالزخم
Optional · momentum; not a strict rep|اختياري · بالزخم؛ ليس تكراراً صحيحاً
Assisted · record your band|بمساعدة · سجل مطاط المقاومة
Supported tuck back lever|باك ليفر متكور مع دعم
Tuck back lever|باك ليفر متكور
Advanced tuck back lever|باك ليفر بتكور متقدم
Straddle back lever|باك ليفر بساقين متباعدتين
One-leg back lever|باك ليفر بساق واحدة
Full back lever|باك ليفر كامل
Band-assisted tuck back lever|باك ليفر متكور بمطاط المقاومة
Band-assisted advanced tuck back lever|باك ليفر بتكور متقدم بمطاط المقاومة
Band-assisted straddle back lever|باك ليفر بساقين متباعدتين بمطاط المقاومة
Band-assisted back lever|باك ليفر بمطاط المقاومة
Tuck lever|ليفر متكور
Tuck front lever|فرونت ليفر متكور
Tuck front lever hold|ثبات فرونت ليفر متكور
Advanced tuck front lever|فرونت ليفر بتكور متقدم
Straddle front lever|فرونت ليفر بساقين متباعدتين
One-leg front lever|فرونت ليفر بساق واحدة
Full front lever|فرونت ليفر كامل
Band-assisted tuck front lever|فرونت ليفر متكور بمطاط المقاومة
Band-assisted advanced tuck front lever|فرونت ليفر بتكور متقدم بمطاط المقاومة
Band-assisted straddle front lever|فرونت ليفر بساقين متباعدتين بمطاط المقاومة
Band-assisted front lever|فرونت ليفر بمطاط المقاومة
One-leg or straddle|ساق واحدة أو ساقان متباعدتان
One-leg / straddle|ساق واحدة / ساقان متباعدتان
Band-assisted one-leg or straddle|ساق واحدة أو ساقان متباعدتان بمطاط المقاومة
Band-assisted one-leg / straddle|ساق واحدة / ساقان متباعدتان بمطاط المقاومة
Band-assisted full hold|ثبات كامل بمطاط المقاومة
Band-assisted full|كامل بمطاط المقاومة
Supported vertical flag|علم عمودي مع دعم
Tuck flag|علم متكور
Tuck human flag|علم بشري متكور
Straddle flag|علم بساقين متباعدتين
Straddle human flag|علم بشري بساقين متباعدتين
Full human flag|علم بشري كامل
Band-assisted tuck flag|علم متكور بمطاط المقاومة
Band-assisted tuck human flag|علم بشري متكور بمطاط المقاومة
Band-assisted straddle flag|علم بساقين متباعدتين بمطاط المقاومة
Band-assisted straddle human flag|علم بشري بساقين متباعدتين بمطاط المقاومة
Band-assisted human flag|علم بشري بمطاط المقاومة
Tuck planche|بلانش متكور
Advanced tuck planche|بلانش بتكور متقدم
Straddle planche|بلانش بساقين متباعدتين
Band-assisted tuck planche|بلانش متكور بمطاط المقاومة
Band-assisted advanced tuck planche|بلانش بتكور متقدم بمطاط المقاومة
Band-assisted straddle planche|بلانش بساقين متباعدتين بمطاط المقاومة
Band-assisted planche|بلانش بمطاط المقاومة
Band-assisted straddle|ساقان متباعدتان بمطاط المقاومة
Elevated bike push-up|ضغط البايك مع رفع القدمين
Elevated bike push-ups|ضغط البايك مع رفع القدمين
Wall handstand push-up|ضغط الوقوف على اليدين على الحائط
Wall handstand push-ups|ضغط الوقوف على اليدين على الحائط
Controlled negative|نزول بطيء متحكم به
Controlled assisted negative|نزول بطيء متحكم به بمساعدة
Assisted handstand push-up negative|نزول ضغط الوقوف على اليدين بمساعدة
Freestanding handstand push-up|ضغط الوقوف الحر على اليدين
Freestanding handstand push-ups|ضغط الوقوف الحر على اليدين
Archer pull-up|عقلة الرامي
Archer pull-ups|عقلة الرامي
Offset assisted pull|سحب غير متماثل بمساعدة
Offset assisted pull-ups|عقلة غير متماثلة بمساعدة
Assisted one-arm pull-up|عقلة بذراع واحدة بمساعدة
Assisted one-arm pull-ups|عقلة بذراع واحدة بمساعدة
Band-assisted one-arm pull-up|عقلة بذراع واحدة بمطاط المقاومة
Strict one-arm pull-up|عقلة صحيحة بذراع واحدة
Controlled weight shifts|نقل الوزن بتحكم
Weight shifts|نقل الوزن
Fingertip-assisted balance|توازن بمساعدة أطراف الأصابع
Fingertip-assisted|بمساعدة أطراف الأصابع
Assisted one-arm balance|توازن على يد واحدة بمساعدة
Fingertip-assisted handstand|وقوف على اليدين بمساعدة أطراف الأصابع
Freestanding one-arm handstand hold|ثبات حر على يد واحدة
One-arm handstand|الوقوف على يد واحدة
One-hand handstand|الوقوف على يد واحدة
One-hand handstand hold|ثبات الوقوف على يد واحدة
Freestanding one-arm handstand|الوقوف الحر على يد واحدة
Assisted one-arm handstand hold|ثبات على يد واحدة بمساعدة
Assisted one-arm handstand|وقوف على يد واحدة بمساعدة
Handstand weight shifts|نقل الوزن أثناء الوقوف على اليدين
Handstand shoulder taps|لمس الكتفين أثناء الوقوف على اليدين
Incline push-up|الضغط على سطح مرتفع
Incline push-ups|الضغط على سطح مرتفع
Negative push-ups|الضغط بالنزول البطيء
First clean push-up|أول تكرار ضغط صحيح
Band-assisted pull-up|عقلة بمطاط المقاومة
Band-assisted pull-ups|عقلة بمطاط المقاومة
Top-position hold|ثبات في الوضعية العلوية
Pull-up hold|ثبات العقلة
Negative pull-ups|عقلة بالنزول البطيء
First clean pull-up|أول تكرار عقلة صحيح
Band-assisted chin-up|عقلة معكوسة بمطاط المقاومة
Band-assisted chin-ups|عقلة معكوسة بمطاط المقاومة
Chin-up hold|ثبات العقلة المعكوسة
Negative chin-ups|عقلة معكوسة بالنزول البطيء
First clean chin-up|أول تكرار عقلة معكوسة صحيح
Supported hold|ثبات مع دعم
Dip support hold|ثبات دعم المتوازي
Band-assisted dip|متوازي بمطاط المقاومة
Band-assisted dips|متوازي بمطاط المقاومة
Negative dips|متوازي بالنزول البطيء
First clean dip|أول تكرار متوازي صحيح
Supported squat|قرفصاء مع دعم
Supported squats|قرفصاء مع دعم
Paused squat|قرفصاء مع توقف
Pause squats|قرفصاء مع توقف
First clean squat|أول تكرار قرفصاء صحيح
Bodyweight squats|قرفصاء بوزن الجسم
Scapular pull-ups|عقلة بلوحي الكتف
Tuck front lever rows|سحب فرونت ليفر متكور
Hollow hold|ثبات الجسم المقعر
Side plank|بلانك جانبي
Hanging oblique raises|رفع جانبي أثناء التعليق
Pseudo planche push-ups|ضغط بلانش وهمي
Assisted chest dips|متوازي الصدر بمساعدة
Straight body, controlled chest lowering to a consistent depth, then full arm extension.|جسم مستقيم، خفض الصدر بتحكم إلى عمق ثابت ثم مد الذراعين بالكامل.
Start from a controlled long-arm hang, pull chin above the bar without swinging, then lower smoothly.|ابدأ من تعليق متحكم به بذراعين ممدودتين، واسحب الذقن فوق العقلة دون تأرجح ثم انزل بسلاسة.
Use an underhand grip, controlled full comfortable range, and no leg drive.|استخدم قبضة معكوسة ومدى حركة كاملاً مريحاً ومتحكماً به دون دفع الساقين.
Stable shoulders, controlled pain-free depth, then press back to supported straight arms. No bounce.|أكتاف ثابتة وعمق متحكم به دون ألم، ثم ادفع إلى ذراعين مستقيمتين مع دعم. دون ارتداد.
Feet stable, knees tracking comfortably, controlled depth and return to standing without losing balance.|قدمان ثابتتان والركبتان تتحركان براحة، وعمق متحكم به ثم العودة للوقوف دون فقدان التوازن.
Controlled full comfortable range, chin over the bar, no leg drive. Record the actual load for the same set.|مدى حركة كامل ومريح ومتحكم به، والذقن فوق العقلة دون دفع الساقين. سجل الحمل الفعلي للمجموعة نفسها.
Count only controlled reps reaching chest-to-bar height. Do not launch from the band.|احتسب التكرارات المتحكم بها التي يصل فيها الصدر إلى العقلة فقط. لا تندفع من المطاط.
From a controlled hang, reach chest-to-bar height without leg drive or assistance.|من تعليق متحكم به، ارفع الصدر إلى العقلة دون دفع الساقين أو مساعدة.
Stable bar support, comfortable controlled depth and full supported arm extension; no bouncing.|دعم ثابت على العقلة وعمق مريح ومتحكم به ومد كامل للذراعين، دون ارتداد.
Unassisted pull, controlled turnover and full support above the bar; no kick or kip.|سحب دون مساعدة وانتقال متحكم به ودعم كامل فوق العقلة، دون ركل أو زخم.
Core compression · straight-arm support · hip flexors|ضغط الجذع · دعم بذراعين مستقيمتين · مثنيات الورك
Shoulder strength · wrist tolerance · balance|قوة الأكتاف · تحمل الرسغين · التوازن
Explosive pull · lats & biceps · straight-bar dip · transition|السحب الانفجاري · الظهر والبايسبس · متوازي العقلة · الانتقال
Straight-arm pulling · shoulder extension · trunk tension|السحب بذراعين مستقيمتين · مد الكتف · شد الجذع
Lat strength · straight-arm scapular control · core & posterior chain|قوة العضلة الظهرية · التحكم بلوح الكتف والذراع مستقيمة · الجذع والسلسلة الخلفية
Shoulder push–pull · lats · obliques · lateral trunk stability|دفع وسحب الأكتاف · الظهر · البطن الجانبية · ثبات الجذع الجانبي
Straight-arm shoulder strength · scapular protraction · wrist & core control|قوة الأكتاف بذراعين مستقيمتين · تقديم لوحي الكتف · التحكم بالرسغ والجذع
Overhead pressing · shoulders & triceps · handstand stability|الدفع فوق الرأس · الأكتاف والترايسبس · ثبات الوقوف على اليدين
Unilateral lat & biceps strength · grip · scapular stability|قوة الظهر والبايسبس من جانب واحد · القبضة · ثبات لوح الكتف
Unilateral shoulder support · hand balance · core and hip control|دعم الكتف من جانب واحد · التوازن على اليد · التحكم بالجذع والورك
Build active hip compression.|طوّر ضغط الورك النشط.
Establish locked-arm support.|أسس الدعم بذراعين مستقيمتين.
Build a stacked body line; use a safe exit.|حافظ على استقامة الجسم واستخدم خروجاً آمناً.
Practice balance with a wall and clear space.|تدرب على التوازن باستخدام حائط ومساحة خالية.
Develop force from a controlled hang; only add weight once strict bodyweight reps are repeatable.|طور القوة من تعليق متحكم به؛ لا تضف وزناً حتى تستطيع تكرار أداء وزن الجسم الصحيح.
Practice height and a smooth pull path before reducing assistance. Avoid using a band to launch yourself.|تدرب على ارتفاع السحب ومساره السلس قبل تقليل المساعدة. تجنب الاندفاع باستخدام المطاط.
Develop pull height without leg drive.|طور ارتفاع السحب دون دفع الساقين.
Develop support and pressing over the bar.|طوّر الدعم والدفع فوق العقلة.
Rehearse the turnover on a low bar, feet or band assisted.|تدرب على الانتقال على عقلة منخفضة بمساعدة القدمين أو المطاط.
The clean muscle-up combines strict weighted pull-ups, chest-to-bar high pulls, straight-bar dips and controlled turnover practice. The +10% weighted pull-up benchmark is an illustrative coaching target, not a universal prerequisite. Kipping is optional and never substitutes for strict form.|يجمع الماسل أب الصحيح بين العقلة بأوزان إضافية والسحب العالي حتى الصدر والمتوازي على العقلة والانتقال المتحكم به. معيار العقلة بوزن إضافي 10% مثال تدريبي وليس شرطاً عاماً. الأداء بالزخم اختياري ولا يعوض الأداء الصحيح.
Use a coach and pain-free shoulder range; avoid forced extension.|استعن بمدرب واستخدم مدى حركة للكتف غير مؤلم، وتجنب المد القسري.
Maintain a stable body line.|حافظ على استقامة الجسم.
Develop straight-arm leverage with assistance as needed.|طور الرافعة بذراعين مستقيمتين مع مساعدة عند الحاجة.
Maintain straight arms and control the shoulder blades.|حافظ على استقامة الذراعين وتحكم بلوحي الكتف.
Build horizontal pulling in a manageable tuck.|طوّر السحب الأفقي في تكور مناسب.
Practice bracing without lumbar arching.|تدرب على شد الجذع دون تقوس أسفل الظهر.
Once strict pulling is comfortable, an optional strength goal is 3–5 weighted pull-ups at +10% body weight. This is supplementary; straight-arm holds and control matter more than any single weighted rep threshold.|عندما يصبح السحب الصحيح مريحاً، يمكن استهداف 3–5 تكرارات عقلة بوزن إضافي 10% كخيار. هذا تكميلي؛ الثبات بذراعين مستقيمتين والتحكم أهم من أي حد تكرارات بأوزان.
Strengthen lateral trunk control symmetrically.|قوّ التحكم الجانبي للجذع بصورة متماثلة.
Build controlled lateral compression.|طوّر الضغط الجانبي المتحكم به.
Rehearse opposing straight-arm forces with feet supported.|تدرب على القوى المتعاكسة بذراعين مستقيمتين مع دعم القدمين.
Build anterior shoulder strength with a manageable lean.|قوّ مقدمة الكتف بميل مناسب.
Build straight-arm and wrist tolerance gradually.|طور تحمل الذراعين المستقيمتين والرسغين تدريجياً.
Maintain a rigid body line.|حافظ على استقامة الجسم وثباته.
Build overhead pressing through a comfortable range.|طوّر قوة الدفع فوق الرأس عبر مدى مريح.
Use a coach, stable wall and safe exit; regress the range if needed.|استعن بمدرب وحائط ثابت وخروج آمن؛ قلل المدى عند الحاجة.
Build a stable inverted body line.|طوّر استقامة الجسم المقلوب وثباته.
Shift load progressively without twisting.|انقل الحمل تدريجياً دون التواء.
Use the other hand to adjust the assistance.|استخدم اليد الأخرى لضبط المساعدة.
Use a band or foot support; avoid forced negatives.|استخدم مطاطاً أو دعماً للقدمين وتجنب النزول القسري.
Optional supplementary goal for experienced weighted athletes: 3–5 weighted pull-ups at +25% body weight, progressed gradually. Not a universal threshold.|هدف تكميلي اختياري للرياضيين المتمرسين بالأوزان: 3–5 تكرارات عقلة بوزن إضافي 25% مع تدرج. ليس حداً عاماً.
Use the wall and a safe exit; shift weight gradually.|استخدم الحائط وخروجاً آمناً وانقل الوزن تدريجياً.
Learn the weight transfer under supervision.|تعلم نقل الوزن تحت إشراف.
Keep the second hand supported and gradually reduce support.|حافظ على دعم اليد الثانية وقلل الدعم تدريجياً.
Suggested starting volume, not a max test. Choose a pain-free regression, leave repetitions in reserve, and rest between sets.|حجم تدريب مقترح للبداية وليس اختباراً للحد الأقصى. اختر نسخة غير مؤلمة واترك تكرارات احتياطية واسترح بين المجموعات.
Wide push-ups|ضغط بقبضة واسعة
Ring push-ups|ضغط بالحلقات
Archer push-ups|ضغط الرامي
Tempo push-ups|ضغط بإيقاع
Pause push-ups|ضغط مع توقف
Deficit push-ups|ضغط بمدى إضافي
Explosive push-ups|ضغط انفجاري
Clap push-ups|ضغط مع تصفيق
Ring flyes|تفتيح بالحلقات
Decline push-ups|ضغط والقدمان مرتفعتان
Decline archer push-ups|ضغط الرامي والقدمان مرتفعتان
Decline ring push-ups|ضغط بالحلقات والقدمان مرتفعتان
Decline wide push-ups|ضغط واسع والقدمان مرتفعتان
Decline deficit push-ups|ضغط بمدى إضافي والقدمان مرتفعتان
Band incline press|دفع مائل بمطاط المقاومة
Low-to-high band fly|تفتيح بالمطاط من أسفل لأعلى
Chest dips|متوازي للصدر
Ring dips|متوازي بالحلقات
Incline wide push-ups|ضغط واسع على سطح مرتفع
High-to-low band fly|تفتيح بالمطاط من أعلى لأسفل
Korean dips|متوازي كوري
Hindu push-ups|ضغط هندي
Dive bomber push-ups|ضغط انسيابي
Wall walks|مشي اليدين على الحائط
Band overhead press|دفع فوق الرأس بمطاط المقاومة
Close-grip push-ups|ضغط بقبضة ضيقة
Tempo dips|متوازي بإيقاع
Bench dips|متوازي على مقعد
Bodyweight skull crushers|تمديد الترايسبس بوزن الجسم
Sphinx push-ups|ضغط سفنكس
Tiger bend push-ups|ضغط انحناء النمر
Band triceps pushdown|دفع ترايسبس للأسفل بالمطاط
Ring triceps extensions|تمديد الترايسبس بالحلقات
Wide-grip pull-ups|عقلة بقبضة واسعة
Neutral-grip pull-ups|عقلة بقبضة محايدة
Tempo pull-ups|عقلة بإيقاع
Typewriter pull-ups|عقلة جانبية
L-sit pull-ups|عقلة مع ثبات L-sit
Band lat pulldown|سحب ظهري للأسفل بالمطاط
Australian rows|سحب أسترالي
Wide-grip rows|سحب أفقي بقبضة واسعة
Ring rows|سحب أفقي بالحلقات
Archer rows|سحب أفقي للرامي
Feet-elevated rows|سحب أفقي والقدمان مرتفعتان
Table rows|سحب أفقي أسفل الطاولة
Band seated row|سحب جالس بالمطاط
Scapular rows|سحب بلوحي الكتف
Band pull-aparts|فتح المطاط
Band face pulls|سحب المطاط نحو الوجه
Ring face pulls|سحب الحلقات نحو الوجه
Ring rear delt fly|تفتيح الكتف الخلفي بالحلقات
Prone Y raises|رفع الذراعين على شكل Y من الانبطاح
Prone T raises|رفع الذراعين على شكل T من الانبطاح
Band reverse fly|تفتيح عكسي بالمطاط
High rows|سحب أفقي مرتفع
Wall angels|حركة الملاك على الحائط
Weighted chin-ups|عقلة معكوسة بأوزان
Close-grip chin-ups|عقلة معكوسة بقبضة ضيقة
Tempo chin-ups|عقلة معكوسة بإيقاع
Underhand rows|سحب أفقي بقبضة معكوسة
Ring biceps curls|ثني البايسبس بالحلقات
Pelican curls|ثني البايسبس بطريقة البجع
Band biceps curls|ثني البايسبس بالمطاط
Hammer curl|ثني المطرقة
Dead hang|تعليق سلبي
Active hang|تعليق نشط
Towel hang|تعليق بمنشفة
One-arm hang|تعليق بذراع واحدة
False grip hang|تعليق بقبضة زائفة
Fingertip push-up hold|ثبات الضغط على أطراف الأصابع
Towel pull-ups|عقلة بمنشفة
Wrist curls|ثني الرسغ
Reverse wrist curls|ثني الرسغ عكسياً
Tempo squats|قرفصاء بإيقاع
Jump squats|قرفصاء مع قفز
Bulgarian split squats|قرفصاء بلغارية
Forward lunges|اندفاع أمامي
Step-ups|صعود منصة
Pistol squats|قرفصاء بساق واحدة (بيستول)
Shrimp squats|قرفصاء شريمب
Sissy squats|قرفصاء سيسي
Wall sit|جلوس على الحائط
Cossack squats|قرفصاء قوزاق
Nordic curls|ثني نورديك للفخذ
Assisted Nordic curls|ثني نورديك بمساعدة
Sliding leg curls|ثني الساقين بالانزلاق
Single-leg sliding leg curls|ثني ساق واحدة بالانزلاق
Single-leg Romanian deadlift|رفعة رومانية بساق واحدة
Good mornings|انحناء الجذع
Back extensions|تمديد الظهر
Glute-ham walkouts|مشي القدمين من وضع الجسر
Band leg curls|ثني الساقين بالمطاط
Glute bridges|جسر الألوية
Single-leg glute bridges|جسر الألوية بساق واحدة
Hip thrusts|دفع الورك
Reverse lunges|اندفاع خلفي
Curtsy lunges|اندفاع متقاطع
Donkey kicks|ركلات خلفية
Fire hydrants|رفع الورك جانبياً على أربع
Frog pumps|دفع الورك بوضع الضفدع
Lateral band walks|مشي جانبي بالمطاط
Standing calf raises|رفع الكعبين وقوفاً
Single-leg calf raises|رفع الكعب بساق واحدة
Deficit calf raises|رفع الكعبين بمدى إضافي
Seated calf raises|رفع الكعبين جلوساً
Jump rope|قفز الحبل
Pogo hops|قفزات قصيرة
Tiptoe walk|مشي على أطراف الأصابع
Bent-knee calf raises|رفع الكعبين بركبتين مثنيتين
Donkey calf raises|رفع الكعبين مع انحناء الجذع
Sit-ups|تمرين الجلوس
Crunches|كرنش البطن
Reverse crunches|كرنش عكسي
Hanging knee raises|رفع الركبتين أثناء التعليق
Hanging leg raises|رفع الساقين أثناء التعليق
Leg raises|رفع الساقين
Toes to bar|رفع أصابع القدمين إلى العقلة
V-ups|رفع الجسم على شكل V
Dead bug|ديد باغ
Side plank hip dips|خفض الورك في البلانك الجانبي
Russian twists|لف روسي
Bicycle crunches|كرنش الدراجة
Windshield wipers|تأرجح الساقين جانبياً
Heel touches|لمس الكعبين
Side crunches|كرنش جانبي
Copenhagen plank|بلانك كوبنهاغن
Superman hold|ثبات سوبرمان
Superman raises|رفع سوبرمان
Bird dog|بيرد دوغ
Arch hold|ثبات مقوس
Arch rocks|تأرجح مقوس
Reverse hyperextensions|تمديد عكسي للظهر
Prone swimmers|حركة السباحة من الانبطاح
Back bridge|جسر الظهر
Cobra raises|رفع الكوبرا
Jumping jacks|قفز فتح الذراعين والساقين
Arm circles|دوائر الذراعين
Leg swings|تأرجح الساقين
Inchworms|مشي اليدين للأمام
Wrist circles|دوائر الرسغ
World's greatest stretch|تمدد كامل للجسم
Cat-cow|تمدد القطة والبقرة
Shoulder dislocates|تدوير الكتفين بعصا
Deep squat hold|ثبات القرفصاء العميقة
Pancake stretch|تمدد بانكيك
Handstand practice|تدريب الوقوف على اليدين
Front lever practice|تدريب فرونت ليفر
Back lever practice|تدريب باك ليفر
Burpees|بيربي
Mountain climbers|متسلق الجبل
High knees|رفع الركبتين عالياً
Bear crawl|زحف الدب
Skater jumps|قفزات التزلج
Rep|تكرار
Demo athlete|رياضي تجريبي
Sign in first.|سجل الدخول أولاً.
Enter a display name between 2 and 40 characters.|أدخل اسم عرض بين حرفين و40 حرفاً.
Enter a valid calisthenics start date that is not in the future.|أدخل تاريخ بدء صحيحاً ليس في المستقبل.
Choose a valid program preference.|اختر تفضيلاً صالحاً للبرنامج.
Choose a valid target level.|اختر مستوى هدف صالحاً.
`;
Object.assign(AR,Object.fromEntries(terms.trim().split('\n').map(line=>line.split('|',2)).filter(x=>x.length===2).map(([en,ar])=>[en.toLowerCase(),ar])));
Object.assign(AR,{
 'about you':'نبذة عنك','strength':'القوة','skills & benchmarks':'المهارات والمعايير','your level':'مستواك',
 'complete your profile before continuing.':'أكمل ملفك الشخصي قبل المتابعة.','complete your profile first.':'أكمل ملفك الشخصي أولاً.',
 'illustrative athlete performing a':'صورة توضيحية لرياضي يؤدي مهارة','illustration of an athlete performing a':'صورة توضيحية لرياضي يؤدي مهارة',
 'athlete holding a front lever':'رياضي يؤدي ثبات الفرونت ليفر','month':'شهر','months':'أشهر','year':'سنة','years':'سنوات','set':'مجموعة','hold':'ثبات',
 'controlled reps':'تكرارات متحكم بها','strict reps':'تكرارات صحيحة','skill':'مهارة','progression':'تدرج','journey':'رحلة',
 'ci':'CI','/ 100 ci':'/ 100 CI','ci suggestion:':'اقتراح المؤشر:',
 '. strength and skill qualification gates also apply.':'، وتُطبق أيضاً شروط التأهل للقوة والمهارات.',
 '. timed holds are not counted.':'، ولا تُحتسب مدد الثبات.',
 '. skill benchmarks are app coaching targets, not validated individual prerequisites. milestones use self-reported training results; ci is calculated from assessments only. this is general training guidance, not an individualized medical or coaching assessment.':'، معايير المهارات أهداف تدريبية مقترحة وليست شروطاً فردية معتمدة. تعتمد الأهداف على نتائج التدريب المسجلة ذاتياً؛ ويحسب المؤشر من التقييمات فقط. هذه إرشادات عامة لا تقييم طبي أو تدريبي فردي.',
 'and recorded training sets or holds. suggested benchmarks — not a guarantee of readiness.':'والمجموعات أو فترات الثبات المسجلة. معايير مقترحة وليست ضماناً للجاهزية.',
 'best clean reps or hold time, from your assessment on':'أفضل تكرارات صحيحة أو مدة ثبات من تقييمك بتاريخ',
 'this is optional and not tracked by the baseline test.':'هذا اختياري ولا يتابعه التقييم الأولي.',
 'any comfortable added load may be recorded; the illustrative benchmark counts sets at or above +':'يمكن تسجيل أي وزن إضافي مريح؛ يحتسب المعيار التوضيحي المجموعات عند أو فوق +',
 'for your last recorded weight, the example added load is about':'بناءً على آخر وزن مسجل، فإن الوزن الإضافي في المثال نحو',
 'use the weighted pull-up milestone to log your actual load and reps.':'استخدم هدف العقلة بأوزان لتسجيل الحمل الفعلي والتكرارات.',
 'no qualifying set at target load':'لا توجد مجموعة مؤهلة بالوزن المستهدف',
 'no baseline yet':'لا يوجد تقييم أولي بعد','no qualifying set':'لا توجد مجموعة مؤهلة',
 'step':'خطوة','log again':'سجل مجدداً','& mark done':'وتحديده مكتملاً','and distance for a 70 kg athlete':'والمسافة لرياضي وزنه 70 كغ',', distance and body weight':'والمسافة ووزن الجسم',
 '· advanced':'· متقدم','· recommended':'· موصى به','· unlocked':'· متقن','· tests':'· اختبارات','· muscle index':'· مؤشر العضلات','· muscle mass index':'· مؤشر كتلة العضلات','kg/m² · body fat':'كغ/م² · دهون الجسم',
 'from frog hold to mastery. tap a skill to explore its detailed ladder.':'من ثبات الضفدع إلى الإتقان. اختر مهارة لاستكشاف تدرجها التفصيلي.',
 'build your next skill from your latest tested ability.':'طوّر مهارتك التالية وفق آخر نتيجة اختبرتها.',
 'assess your level':'قيّم مستواك','to open personalized strength targets.':'لفتح أهداف القوة المخصصة.',
 'practiced · last':'تمت ممارسته · الأخير','usual training day, not logged':'يوم تدريب معتاد غير مسجل','in progress':'قيد التقدم',
 'clean maximum reps or hold time':'أقصى تكرارات صحيحة أو مدة ثبات','recorded sets':'المجموعات المسجلة','in this session':'في هذه الجلسة',
 'use comfortable assistance':'استخدم مساعدة مريحة','use a familiar comfortable load':'استخدم وزناً مألوفاً ومريحاً',
 'foundation a · pull & control':'الأساسيات أ · السحب والتحكم','pull & control':'السحب والتحكم',
 'sample, not a personal prescription. use a stable setup and easy, controlled movements; adjust to your ability.':'مثال وليس وصفة شخصية. استخدم تجهيزاً ثابتاً وحركات سهلة متحكم بها، وعدلها وفق قدرتك.',
 'step 1 of 4':'الخطوة 1 من 4','step 2 of 4':'الخطوة 2 من 4','step 3 of 4':'الخطوة 3 من 4','step 4 of 4':'الخطوة 4 من 4',
});
AR['checking social sign-in availability…']='جارٍ التحقق من طرق تسجيل الدخول…';
AR['unavailable providers are disabled.']='طرق تسجيل الدخول غير المتاحة معطلة.';
Object.assign(AR,{
 'essentials':'الأساسيات', 'log assessment':'سجل التقييم','tested':'مختبر',
 'sets, reps, hold, distance':'المجموعات والتكرارات والثبات والمسافة',
 'sets, reps, hold, weight, distance':'المجموعات والتكرارات والثبات والوزن والمسافة',
 ', archived workout available':'، جلسة مؤرشفة متاحة',', open detailed ladder':'، افتح السلم التفصيلي',
 'at +':'بوزن إضافي +','for':'لـ','on':'في','kg.':'كغ.',
 'enter a valid date of birth between 1900 and today, or leave it blank.':'أدخل تاريخ ميلاد صالحاً بين 1900 واليوم أو اتركه فارغاً.',
 'enter a whole number from 0 to 1000 for every strength and skill test.':'أدخل عدداً صحيحاً من 0 إلى 1000 لكل اختبار قوة ومهارة.',
 'optional benchmarks must be whole numbers from 0 to 1000.':'يجب أن تكون المعايير الاختيارية أعداداً صحيحة من 0 إلى 1000.',
 'optional advanced skills must be whole numbers from 0 to 1000.':'يجب أن تكون المهارات المتقدمة الاختيارية أعداداً صحيحة من 0 إلى 1000.',
 'select a calisthenics ladder program import (1–100 templates).':'اختر ملف استيراد برنامج كاليستنكس لادر (1–100 قالب).',
 'duplicate template id or theme/level in import.':'هناك معرف قالب أو موضوع/مستوى مكرر في الاستيراد.',
 'a session can contain at most 50 exercises. remove an entry or use a different date.':'يمكن أن تحتوي الجلسة على 50 تمريناً كحد أقصى. أزل تمريناً أو استخدم تاريخاً مختلفاً.',
 'training log is not ready.':'سجل التمارين غير جاهز.',
 'enter a different email address.':'أدخل عنوان بريد إلكتروني مختلفاً.',
 'import is too large.':'ملف الاستيراد كبير جداً.',
 'enter added load and your body weight for this set.':'أدخل الوزن الإضافي ووزن جسمك لهذه المجموعة.',
 'enter both sides as whole number from 0 to 1000.':'أدخل نتيجة كل جانب كعدد صحيح من 0 إلى 1000.',
 'enter a whole number from 0 to 1000.':'أدخل عدداً صحيحاً من 0 إلى 1000.',
 'enter a valid non-negative whole number.':'أدخل عدداً صحيحاً صالحاً غير سالب.',
 'invalid login credentials':'بيانات تسجيل الدخول غير صحيحة',
 'email not confirmed':'لم يُؤكد البريد الإلكتروني',
 'user already registered':'المستخدم مسجل بالفعل',
 'password should be at least 8 characters.':'يجب ألا تقل كلمة المرور عن 8 أحرف.',
 'authentication was not completed. please try again.':'لم تكتمل المصادقة. حاول مرة أخرى.',
});
