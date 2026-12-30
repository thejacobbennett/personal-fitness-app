// Append to the original 19 moves. Keep IDs stable for saved workouts.
// ID | exercise | muscles | pattern | equipment | demo | setup | form cue
const additions = `
19|Seated cable chest press|chest triceps deltoids|Push|Cable|cable-chest-press|Set handles at chest height and sit with feet flat.|Press forward with wrists above elbows. Return without letting the stack drop.
20|Cable crossover|chest|Push|Cable|cable-pec-fly|Stand between high pulleys in a staggered stance. Lean forward slightly.|Sweep handles together in front of the lower chest with soft elbows. Open slowly to a gentle stretch.
21|Incline dumbbell press|chest deltoids triceps|Push|Dumbbells|dumbbell-incline-bench-press|Set a low incline. Plant your feet and bring light weights beside your upper chest.|Press upward, keeping wrists stacked over elbows. Lower without flaring the elbows.
22|Incline push-up|chest triceps|Push|Bodyweight|incline-push-up|Place hands on a fixed bench or rail. Step back into a straight line.|Lower your chest toward the support and press away. Use a higher surface to make it easier.
23|Narrow incline push-up|triceps chest|Push|Bodyweight|incline-push-up|Use a sturdy elevated surface and place your hands just inside shoulder width.|Keep elbows near your ribs. Lower as one unit and press back up.
24|Feet-elevated push-up|chest deltoids triceps|Push|Bodyweight|decline-push-up|After mastering floor push-ups, rest toes on a low, stable step.|Keep hips in line with shoulders and heels. Lower your chest, then press away.
25|Band chest fly|chest|Push|Bands||Secure a band behind you at chest height. Step forward until there is light tension.|Bring hands together as if hugging a wide barrel. Resist the band on the return.
26|Arnold press|deltoids triceps|Push|Dumbbells|dumbbell-arnold-press|Sit upright with light weights in front of your shoulders, palms facing you.|Rotate palms forward as you press overhead. Reverse smoothly within a pain-free range.
27|Anchored band reverse fly|deltoids upper-back trapezius|Pull|Bands|band-rear-delt-fly|Fasten a band to a secure post at shoulder height. Face it with arms extended.|Open your arms with a slight elbow bend. Return slowly without shrugging.
28|Band pull-apart|upper-back trapezius deltoids|Pull|Bands|band-pull-apart|Hold a light band at chest height, hands a little wider than shoulders.|Spread hands apart until the band approaches your chest. Ease back with ribs down.
29|Cable reverse fly|deltoids upper-back trapezius|Pull|Cable|cable-high-reverse-fly|Take the opposite cable in each hand and stand centered between pulleys.|Open your arms in a wide arc. Pause with hands roughly in line with shoulders.
30|Dumbbell lateral raise|deltoids|Push|Dumbbells|dumbbell-lateral-raise|Stand tall with light dumbbells at your sides and elbows slightly bent.|Lift out and slightly forward to a comfortable height below or at the shoulders. Lower without swinging.
31|Band lateral raise|deltoids|Push|Bands|band-low-lateral-raise|Stand on the middle of a light resistance band. Start with hands beside your hips.|Lead with elbows, lifting arms outward. Keep shoulders relaxed as you lower.
32|Dumbbell shrug|trapezius forearm|Pull|Dumbbells|dumbbell-shrug|Stand with weights beside your thighs and head level.|Lift shoulders toward your ears. Pause and lower without rolling them.
33|Low cable shrug|trapezius|Pull|Cable||Face a low pulley with a straight bar. Step back enough to keep the cable taut.|Keep elbows straight and elevate shoulders evenly. Return slowly.
34|Barbell shrug|trapezius forearm|Pull|Barbell|barbell-shrug|Start with a light bar on a rack at thigh height. Grip just outside your legs.|Stand tall and lift both shoulders straight up. Keep chin level and arms long.
35|Chest-supported row|upper-back trapezius biceps deltoids|Pull|Dumbbells|dumbbell-laying-incline-row|Lie face down on an incline bench with feet planted and arms hanging freely.|Row dumbbells toward your lower ribs. Keep chest supported as you lower.
36|One-arm dumbbell row|upper-back biceps forearm|Pull|Dumbbells|dumbbell-kneeling-single-arm-row|Support a hand and knee on a flat bench. Hold a weight in the other hand.|Draw elbow toward hip without rotating your trunk. Lower and repeat on both sides.
37|Bent-over dumbbell row|upper-back biceps lower-back|Pull|Dumbbells||Hinge at the hips with knees soft. Let two light weights hang below shoulders.|Hold the trunk steady and draw elbows back. Lower without rounding your back.
38|Close-grip pulldown|upper-back biceps|Pull|Cable|machine-pulldown|Attach a narrow neutral-grip handle. Adjust the thigh pad snugly.|Pull elbows toward your sides and handle toward your upper chest. Avoid rocking.
39|Single-arm pulldown|upper-back biceps|Pull|Cable||Use a single handle on a high cable. Sit with thighs supported.|Pull one elbow down toward your hip. Let the arm reach up slowly. Switch sides.
40|Straight-arm rope pulldown|upper-back|Pull|Cable|cable-standing-bilateral-straight-arm-pull-in|Face a high pulley holding both rope ends. Hinge forward slightly.|Maintain a soft elbow angle and sweep arms down toward thighs. Return with control.
41|Pull-up|upper-back biceps forearm|Pull|Bodyweight|pull-ups|Grip a secure bar slightly wider than shoulders, palms forward. Use assistance as needed.|Pull elbows down toward ribs without kicking. Lower gradually. Stop before form breaks.
42|Chin-up|biceps upper-back forearm|Pull|Bodyweight|chin-ups|Use a shoulder-width underhand grip on a stable bar. Choose assistance if needed.|Pull your chest toward the bar without craning your neck. Descend slowly.
43|Standing trunk rotation|upper-back obliques|Mobility|Bodyweight||Stand hip-width with hands on hips and knees soft.|Turn your chest gently each way without forcing your lower back. Pause at a comfortable limit.
44|Wall lat stretch|upper-back|Stretch|Bodyweight||Rest one bent arm on a sturdy doorway with the elbow near shoulder height.|Shift hips away until you feel a gentle stretch down your side. Repeat on the other side.
45|Alternating hammer curl|biceps forearm|Pull|Dumbbells|dumbbell-hammer-curl|Stand with a weight in each hand, palms facing thighs.|Curl one arm with your thumb pointing up. Lower fully before switching arms.
46|Barbell curl|biceps forearm|Pull|Barbell|barbell-curl|Hold a light bar palms up with elbows close to your sides.|Curl without leaning back. Lower the bar slowly and keep wrists neutral.
47|Cable rope hammer curl|biceps forearm|Pull|Cable|cable-rope-hammer-curl|Attach a rope to the low pulley and hold the ends with palms facing each other.|Keep elbows still as you curl toward shoulders. Return without losing tension.
48|Concentration curl|biceps|Pull|Dumbbells|dumbbell-concentration-curl|Sit with feet apart. Brace the back of one upper arm against your inner thigh.|Curl toward your shoulder without moving your torso. Lower slowly and switch arms.
49|Dumbbell curl|biceps|Pull|Dumbbells|dumbbell-curl|Stand tall with weights at sides, palms forward.|Bend both elbows without swinging. Lower at the same pace while keeping elbows close.
50|Single-arm cable extension|triceps|Push|Cable|cable-single-arm-pushdown|Attach one handle to a high pulley. Keep elbow tucked against your side.|Straighten the elbow toward your thigh. Let the handle rise slowly. Switch arms.
51|Overhead rope extension|triceps|Push|Cable|cable-rope-overhead-tricep-extension|Face away from the cable tower with a split stance and rope behind your head.|Straighten elbows while keeping upper arms still and ribs down. Bend slowly.
52|Dumbbell kickback|triceps|Push|Dumbbells|dumbbell-tricep-kickback|Brace one hand on a bench and hinge forward. Keep the working elbow by your ribs.|Extend the forearm behind you. Pause, bend slowly and switch sides.
53|Rope pushdown|triceps|Push|Cable|cable-rope-pushdown|Stand facing the high cable with elbows at your sides. Hold both rope ends.|Straighten arms and separate the ends slightly. Bend elbows without swinging shoulders forward.
54|Overhead triceps stretch|triceps|Stretch|Bodyweight||Raise one arm and bend your elbow so the hand reaches behind your head.|Support the elbow gently with your other hand. Keep ribs down and repeat on the other side.
55|Cable wrist curl|forearm|Pull|Cable|cable-wrist-curl|Hold a low cable bar palms up with forearms supported.|Curl only at the wrists. Ease back to neutral with a light load.
56|Reverse wrist curl|forearm|Pull|Dumbbells|dumbbell-wrist-extension|Sit with forearms supported on thighs and hands over knees, palms down.|Lift the backs of your hands toward you. Lower slowly through a small range.
57|Seated wrist curl|forearm|Pull|Dumbbells|dumbbell-wrist-curl|Support forearms on thighs with palms up. Keep hands just past knees.|Curl light weights toward you without lifting elbows. Return slowly.
58|Kneeling forearm stretch|forearm|Stretch|Bodyweight||Kneel and place palms down with fingers turned gently toward your knees.|Shift hips back a little until the inner forearms stretch. Keep most weight on your knees.
59|Forearm pronation|forearm|Pull|Dumbbells|wrist-supinations-pronations|Support the upper arm with the elbow bent. Practice without weight first.|Turn your palm downward without twisting the shoulder. Return gently and change sides.
60|Forearm supination|forearm|Pull|Dumbbells|wrist-supinations-pronations|Rest on your side with elbow bent at a right angle. Start unloaded.|Rotate the forearm to turn the palm up. Return slowly and repeat on both sides.
61|Floor crunch|abs|Core|Bodyweight|crunch|Lie with knees bent and feet flat. Rest fingertips beside your ears.|Breathe out and lift shoulder blades a few inches. Lower slowly without pulling your head.
62|Bent-knee hip raise|abs|Core|Bodyweight|reverse-crunch|Lie on your back with knees bent over hips and arms down.|Curl your pelvis just off the floor using your abdomen. Lower without swinging legs.
63|Forearm plank|abs obliques lower-back|Core|Bodyweight|plank|Place elbows below shoulders and step feet back. Use knees for less load.|Keep ears, hips and ankles aligned. Breathe steadily and lower before your back sags.
64|Alternating heel reach|obliques abs|Core|Bodyweight|alternating-heel-touch|Lie with knees bent, feet flat and arms at your sides.|Lift shoulders slightly and reach along the floor toward one heel, then the other.
65|Bicycle crunch|obliques abs|Core|Bodyweight|bicycle-crunch|Lie with knees lifted and fingertips beside your ears.|Rotate your ribs toward the opposite knee as you lengthen one leg. Alternate slowly without tugging your neck.
66|Oblique crunch|obliques abs|Core|Bodyweight|oblique-crunch|Lie with knees bent and feet supported. Rest a hand behind your head.|Exhale and lift one shoulder toward the opposite knee. Lower fully and switch sides.
67|High-to-low cable chop|obliques abs|Core|Cable|cable-standing-high-to-low-wood-chopper|Stand side-on to a high cable with both hands on the handle. Start light.|Move down toward the opposite hip. Turn hips and feet together. Return slowly, then switch sides.
68|Cat stretch|lower-back abs|Mobility|Bodyweight|cat-pose|Start on hands and knees with hands beneath shoulders.|Exhale as you gently round your spine. Inhale back to neutral without forcing the range.
69|Child’s pose|lower-back upper-back|Stretch|Bodyweight|child-pose-arms-extended|Kneel on a mat with hands forward. Place a cushion behind knees if helpful.|Shift hips toward heels within a comfortable range. Reach hands forward and relax your shoulders.
70|Knees-to-chest stretch|lower-back gluteal|Stretch|Bodyweight||Lie on your back with both knees bent. Hold behind your thighs.|Bring knees toward your torso only to a mild stretch. Keep head supported.
71|Standing pelvic tilt|abs lower-back|Mobility|Bodyweight||Stand with knees relaxed and hands on hips.|Gently tip the front of your pelvis upward to flatten the lower back slightly. Release to neutral.
72|Pelvic tilt to bridge|gluteal abs lower-back hamstring|Lower|Bodyweight|glute-bridge|Lie with feet flat, knees bent and heels near hips.|Tilt your pelvis gently, then use your glutes to raise your hips. Lower gradually and relax.
73|Bodyweight squat|quadriceps gluteal adductors|Lower|Bodyweight|bodyweight-squat|Stand with feet about shoulder width and toes slightly out. Keep a sturdy chair nearby.|Bend knees and hips together. Keep heels grounded and knees aligned with toes as you stand.
74|Dumbbell forward lunge|quadriceps gluteal adductors|Lower|Dumbbells|dumbbell-forward-lunge|Stand tall with weights at sides. Practice without weights first.|Take a comfortable step forward, lower both knees and push back through the front foot. Alternate.
75|Dumbbell reverse lunge|quadriceps gluteal|Lower|Dumbbells|dumbbell-reverse-lunge|Hold light weights at your sides. Start without weight if balance is unfamiliar.|Step one foot back and lower straight down. Drive through the front foot to stand. Switch legs.
76|Dumbbell squat|quadriceps gluteal adductors|Lower|Dumbbells||Hold weights beside your thighs with feet comfortably apart.|Sit down between your hips and keep weights beside your legs. Press through whole feet to rise.
77|Kneeling quad stretch|quadriceps|Stretch|Bodyweight||Start on hands and knees on padding. Bend one knee and carefully reach back for the ankle.|Keep hips level and ease heel toward your seat. Stop if your knee hurts. Switch legs.
78|Glute bridge|gluteal hamstring|Lower|Bodyweight|glute-bridge|Lie on your back with knees bent and feet flat about hip-width apart.|Drive through your feet until your hips line up with shoulders and knees. Lower without arching your back.
79|Single-leg bridge|gluteal hamstring obliques|Lower|Bodyweight|single-leg-glute-bridge|Start in a bridge position on the floor. Lift one foot while keeping hips level.|Press through the planted heel and raise hips without twisting. Lower fully and change sides.
80|Cable glute kickback|gluteal hamstring|Lower|Cable|cable-standing-glute-kickback|Attach an ankle cuff to a low pulley. Face the tower and hold a stable support.|Move your leg straight back a short distance. Keep pelvis steady and return slowly. Switch legs.
81|Cable pull-through|gluteal hamstring lower-back|Lower|Cable|cable-pull-through|Stand facing away from a low rope pulley. Hold the ends between your legs.|Soften knees and push hips back. Squeeze glutes to stand tall without leaning backward.
82|Hip abductor machine|gluteal|Lower|Machine|machine-hip-abduction|Sit with pads outside knees and choose a narrow, comfortable start position.|Press knees apart evenly. Pause, then control the pads inward without bouncing.
83|Banded monster walk|gluteal|Lower|Bands||Place a light loop band above your knees to start. Bend knees slightly.|Maintain gentle outward pressure and take short diagonal steps. Keep knees aligned with toes.
84|Figure-four stretch|gluteal|Stretch|Bodyweight||Lie on your back. Cross one ankle over the opposite thigh above your knee.|Hold behind the uncrossed thigh and bring it toward you. Keep your head relaxed. Change sides.
85|Single knee to chest|gluteal lower-back|Stretch|Bodyweight||Lie down and support the back of one thigh.|Bring that knee toward your chest without lifting your head. Repeat with the other leg.
86|Lying hamstring stretch|hamstring|Stretch|Bodyweight|hamstring-stretch-supine-static|Lie down and lift one leg, supporting the back of your thigh.|Slowly straighten your knee to gentle tension. Keep the other leg relaxed. Change sides.
87|Lying leg curl|hamstring|Lower|Machine||Lie face down. Align knees with the pivot and rest the roller just above the heels.|Curl heels toward your seat without lifting hips. Slowly extend knees without snapping them straight.
88|Romanian deadlift|hamstring gluteal lower-back|Lower|Barbell|barbell-romanian-deadlift|Practice with a dowel before using a bar. Stand tall with knees soft and hands outside thighs.|Push your hips backward, keeping the bar close. Stop before your back rounds and drive hips forward to stand.
89|Runner’s hamstring stretch|hamstring|Stretch|Bodyweight||Use a split stance with hands supported on a low bench if needed.|Shift hips back, softening the front knee and hinging forward slightly. Repeat on the other side.
90|Band hip adduction|adductors|Lower|Bands|band-hip-adduction|Anchor a loop band low and secure it around the nearer ankle. Hold a fixed support.|Move that leg inward against the band without tipping your torso. Return slowly. Repeat on both sides.
91|Cable hip adduction|adductors|Lower|Cable|cable-standing-hip-adduction|Stand sideways beside a low pulley. Strap the near ankle in and steady yourself on the tower.|Draw the working leg toward the midline. Ease back without rotating hips. Switch sides.
92|Hip adductor machine|adductors|Lower|Machine|machine-hip-adduction|Set a comfortable starting width with pads inside knees. Keep your back supported.|Bring thighs together gently, then resist the pads as they open. Avoid a forced stretch.
93|Side-lying inner thigh stretch|adductors|Stretch|Bodyweight||Lie on one side with head supported and bottom knee bent. Support the top thigh with your hand.|Guide the upper leg away from the lower one to gentle inner thigh tension. Switch sides.
94|Seated calf raise|calves|Lower|Machine|seated-calf-raise|Place the balls of your feet on the footplate with pads over thighs. Learn the safety lever first.|Release the stop as instructed. Raise heels steadily and lower without bouncing. Re-engage the stop before leaving.
95|Seated single-leg calf raise|calves|Lower|Dumbbells||Sit on a bench and steady a light weight on the lower thigh above the knee.|Keep toes planted and raise your heel. Pause, lower slowly and change legs.
96|Band calf raise|calves|Lower|Bands|band-calf-raise|Stand on a light band with both forefeet. Hold the ends securely at shoulder level.|Rise onto your toes while keeping the band secure. Lower both heels slowly.
97|Seated calf stretch|calves|Stretch|Bodyweight||Sit tall with legs extended and a soft knee bend. Loop a towel around the forefoot.|Draw toes gently toward your shin without jerking. Repeat on the other leg.
98|Supported ankle circles|calves tibialis|Mobility|Bodyweight|ankle-circle|Hold a fixed rail or sit in a chair. Lift one foot just clear of the ground.|Draw slow small circles with your toes in both directions. Keep your knee still and switch feet.
99|Chin-to-chest stretch|neck trapezius|Stretch|Bodyweight||Sit tall with shoulders loose and hands resting in your lap.|Slowly nod down until the back of the neck feels a gentle stretch. Keep hands off your head.
100|Gentle neck hold|neck|Isometric|Bodyweight||Sit upright with one hand against your forehead and chin level.|Press very lightly into your hand without moving your head. Relax fully. Repeat with your palm behind your head if comfortable.
101|Side neck hold|neck|Isometric|Bodyweight||Sit tall and place a palm just above one ear.|Press your head gently sideways against your hand without moving your neck. Breathe normally. Release and change sides.
102|Side neck stretch|neck trapezius|Stretch|Bodyweight||Sit tall with shoulders relaxed. Keep your gaze forward.|Let one ear move slightly toward your shoulder without pulling on your head. Return to center and change sides.
103|Seated toe raise|tibialis|Lower|Bodyweight|seated-tibialis-raise|Sit on a stable chair with knees bent and both feet flat under your knees.|Keep heels planted and lift the fronts of both feet toward your shins. Lower with control.
104|Wall-supported toe raise|tibialis|Lower|Bodyweight|standing-tibialis-raise|Rest your back against a wall, heels a short distance forward. Start near a rail.|Keep your heels down and lift your toes and forefeet together. Pause, then lower gently.
105|Banded ankle flexion|tibialis|Lower|Bands||Sit facing a low secure band anchor. Loop the band over the top of one forefoot with the heel down.|Pull the front of the foot toward your shin against light tension. Release slowly, then switch feet.
106|Seated ankle pumps|tibialis calves|Mobility|Bodyweight||Sit tall with one foot clear of the floor and the leg supported.|Point the foot gently away, then draw toes back toward your shin. Switch sides.
107|Seated shin stretch|tibialis|Stretch|Bodyweight||Sit near the front of a stable chair. Slide one foot back slightly and point the toes behind you.|Rest the top of the foot lightly on the floor. Stop at mild tension across the shin and avoid pressing down. Change sides.
108|Gentle neck rotations|neck|Mobility|Bodyweight|standing-neck-rotations|Sit or stand tall with your chin level. Keep shoulders facing forward.|Turn your head slowly to look to one side, return to center and alternate. Stop well before strain or dizziness.
109|Chin tuck|neck|Mobility|Bodyweight||Sit with your back supported and eyes facing straight ahead.|Glide your head a short distance straight back, keeping your chin level. Pause gently and relax.
110|Bird dog|lower-back abs obliques gluteal|Core|Bodyweight|bird-dog|Begin on hands and knees, wrists under shoulders. Start with one limb at a time.|Reach one arm forward and the opposite leg back. Keep hips square and return slowly. Alternate sides.
111|Side plank from knees|obliques abs|Core|Bodyweight||Lie on your side with knees bent and elbow directly below your shoulder.|Lift your hips so shoulder, hip and knee form a line. Breathe steadily, lower and switch.
112|Seated hip squeeze|adductors|Isometric|Bodyweight||Sit with both feet flat and a cushion between your knees.|Gently squeeze the cushion without holding your breath. Relax fully before repeating.
113|Standing quad stretch|quadriceps|Stretch|Bodyweight||Hold a sturdy support and bend one knee behind you. Reach for the ankle or use a towel.|Keep knees close together and bring your heel toward your seat until the front thigh gently stretches. Change sides.
114|Doorway chest stretch|chest deltoids|Stretch|Bodyweight||Rest a forearm on a doorframe with your elbow slightly below shoulder level.|Take a small step forward until you feel gentle tension across the chest. Avoid pushing into the front of your shoulder. Switch sides.
`.trim().split('\n')
for(const line of additions){
 const [num,name,targets,type,gear,demo,setup,cue]=line.split('|')
 const id=Number(num), keys=targets.split(' ')
 const group=[...new Set(keys.map(k=>groups[k]))].join(' · ')
 for(const key of keys)anatomy[key].ids.push(id)
 moves[id]={id,name,group,gear,type,setup,cue,demo,keys,illustrated:id>=103}
}
const holdTimes={63:'10–20 sec',111:'10–20 sec per side'}
function dose(m){
 if(m.type==='Stretch')return '15–30 sec'
 if(m.type==='Isometric')return '3–5 sec × 3'
 if(m.type==='Mobility')return '4–6 slow reps'
 if(holdTimes[m.id])return holdTimes[m.id]
 return gentle()?'5–8 reps':'8–12 reps'
}
function coaching(m){
 if(m.type==='Stretch')return 'Hold gently for 15–30 seconds. Never bounce.'
 if(m.type==='Isometric')return 'Use light pressure for 3–5 seconds. Relax between three attempts.'
 if(holdTimes[m.id])return 'Start with '+dose(m)+'. Rest and repeat if you can maintain alignment.'
 if(m.type==='Mobility')return 'Try 4–6 slow repetitions in a comfortable range. Avoid forcing the movement.'
 return gentle()?'Try one light set of 5–8 with support. Ask for help with transfers.':'Try 1–2 sets of 8–12 smooth reps. Rest 1–2 minutes between sets. Finish with three good reps left.'
}
function thumb(m){
 if(!m.illustrated)return `<img loading="lazy" src="photos/${m.id}0.jpg" alt="">`
 const side=bodies[0].some(p=>p.slug===m.keys[0])?0:1
 const svg=bodies[side].map(({slug,path})=>`<path fill="${m.keys.includes(slug)?'#ff5b32':'#c3c6c2'}" d="${Object.values(path).flat().join(' ')}"/>`).join('')
 return `<svg class="mini" aria-hidden="true" viewBox="${724*side} 0 724 1448">${svg}</svg>`
}

