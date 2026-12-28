// Things to find. t(s) asks: is it happening now? s = the state of the ride (see tally() in main.js).
// Places carry x, z (metres) and r, so the map can hint at them; `test` tells tools/finds.mjs how to make the others happen.
const F = [], place = (id, x, z, r, ka, en, hka, hen, more) => F.push({ id, ka, en, hka, hen, x, z, r, t: s => s.on && s.to(x, z) < r && (!more || more(s)) }), deed = (id, ka, en, hka, hen, t, test) => F.push({ id, ka, en, hka, hen, t, test });

// Places (positions from the open map)
place('europe', 6, -14, 45, 'ევროპის მოედანი', 'Europe Square', 'იპოვე ევროპის მოედანი.', 'Find Europe Square.');
place('piazza', 425, 150, 40, 'პიაცა', 'Piazza', 'იპოვე პიაცა.', 'Find the Piazza.');
place('neptune', 104, -165, 35, 'ნეპტუნის შადრევანი', 'Fountain of Neptune', 'იპოვე ნეპტუნის შადრევანი.', 'Find the Fountain of Neptune.');
place('alphabet', 279, -562, 60, 'ანბანის კოშკი', 'Alphabetic Tower', 'იპოვე ანბანის კოშკი.', 'Find the Alphabetic Tower.');
place('lighthouse', 422, -555, 45, 'შუქურა', 'Lighthouse', 'იპოვე ძველი შუქურა.', 'Find the old lighthouse.');
place('colonnades', -171, -393, 60, 'კოლონადები', 'Colonnades', 'იპოვე კოლონადები ბულვარში.', 'Find the colonnades on the boulevard.');
place('mosque', 645, 240, 45, 'ორთა ჯამე', 'Orta Jame', 'იპოვე ცენტრალური მეჩეთი.', 'Find the central mosque.');
place('cathedral', 217, 511, 50, 'საკათედრო ტაძარი', 'Cathedral', 'იპოვე ღვთისმშობლის შობის ტაძარი.', 'Find the Cathedral of the Mother of God.');
place('arena', -1399, 1746, 140, 'არენა', 'The arena', 'იპოვე აჭარაბეთ არენა.', 'Find Adjarabet Arena.');
place('gonio', -5295, 8614, 150, 'გონიო-აფსაროსი', 'Gonio-Apsaros', 'მიდი გონიოს ციხემდე.', 'Reach Gonio Fortress.');
place('peria', 1701, 2795, 120, 'ფერიის მთა', 'Peria Hill', 'ადი საბაგიროს ზედა სადგურამდე.', 'Climb to the upper cable car station.');
place('garden', 6411, -5010, 200, 'ბოტანიკური ბაღი', 'Botanical Garden', 'მიდი ბოტანიკურ ბაღამდე.', 'Reach the Botanical Garden.');

// On the bike
deed('bell', 'ზრრრ', 'Trrring', 'დარეკე ზარი.', 'Ring your bell.', s => s.bells > 0, 'g.keys("KeyB")');
deed('bell7', 'ქორწილი მოდის', 'Here comes the wedding', 'შვიდჯერ ზედიზედ დარეკე.', 'Ring seven times without a pause.', s => s.bells >= 7, 'for(let i=0;i<7;i++){g.keys("KeyB");g.sim(.3)}');
deed('wave', 'გაგიმარჯოს', 'Gagimarjos', 'დაურეკე ზარი გამვლელს ახლოდან.', 'Ring at a passer-by from close up.', s => s.waved, 'g.meet();g.keys("KeyB");g.sim(.3)');
deed('hop', 'ორმო იყო', 'There was a hole', 'ახტი.', 'Jump.', s => s.air, 'g.keys("Space");g.sim(.4)');
deed('longhop', 'თითქმის მფრინავი', 'Nearly a pilot', 'დარჩი ჰაერში წამის სამი მეოთხედი.', 'Stay off the ground for three quarters of a second.', s => s.landed > .75, 'g.road();g.bike.v=9;g.keys("Space");g.sim(1.6)');
deed('wheelie', 'ცალ ბორბალზე', 'Half a bicycle', 'ხუთი წამი მხოლოდ უკანა ბორბალზე.', 'Five seconds on the back wheel alone.', s => s.wheelieT > 5, 'g.road();g.hold(["KeyW","KeyQ"],7.5)');
deed('fast', 'დაღმართმა ქნა', 'Blame the hill', 'გადააჭარბე 50 კმ/სთ-ს.', 'Go over 50 km/h.', s => s.v * 3.6 > 50, 'g.road();g.bike.v=16;g.sim(.3)');
deed('slow', 'ნელა იარე', 'Go slowly', 'ოცი წამი იარე ხუთ კმ/სთ-ზე ნელა, გაუჩერებლად.', 'Ride below 5 km/h for twenty seconds without stopping.', s => s.slowT > 20, 'g.road();for(let i=0;i<80;i++){g.bike.v=1;g.sim(.3)}');
deed('skid', 'აქ ვიღაცამ დაამუხრუჭა', 'Somebody braked here', 'დაამუხრუჭე ისე, რომ საბურავმა იკივლოს.', 'Brake until the tyre squeals.', s => s.skidT > .3, 'g.road();g.bike.v=14;g.hold(["KeyS"],1)');
deed('horn', 'მიდი რა, ძმაო', 'Come on, brother', 'დადექი მანქანის წინ და დაელოდე ქართულ რეაქციას.', 'Stand in front of a car and wait for the local reaction.', s => s.honked, 'g.block();g.sim(16)');
deed('red', 'წითელია', 'It is red', 'შუქნიშანთან ხუთი წამი იდექი. გაგიკვირდება, მაგრამ შეიძლება.', 'Wait at the lights for five seconds. Surprisingly, it can be done.', s => s.lightT > 5, 'g.lights();g.sim(6)');
deed('against', 'ვითომ არ იცოდი', 'You did not know, right', 'შედი ცალმხრივ ქუჩაში საპირისპირო მხრიდან.', 'Enter a one-way street from the wrong end.', s => s.wrongT > 2, 'g.wrong();g.sim(3)');
deed('stairs', 'კბილები დაითვალე', 'Count your teeth', 'ჩადი კიბეზე ველოსიპედით.', 'Take the bike down a flight of steps.', s => s.stepT > .5, 'g.steps();g.sim(1)');
deed('deadend', 'ჩიხი', 'Dead end', 'შედი ქუჩაზე, რომელიც არსად მიდის.', 'Ride into a street that goes nowhere.', s => s.on && / Dead End$/.test(s.street), 'g.street(/ Dead End$/);g.sim(.6)');
deed('grass', 'მწვანე ზოლი', 'Green lane', 'გადადი გზიდან მინდორზე და იარე.', 'Leave the road and ride across a field.', s => s.offT > 4, 'g.field();g.sim(5)');
deed('back', 'ვინ მოგდევს?', 'Who is behind you?', 'იარე და უკან გაიხედე ორი წამი. ფრთხილად.', 'Look over your shoulder for two seconds as you ride. Careful.', s => s.backT > 2, 'g.road();g.bike.v=5;g.hold(["KeyC","KeyW"],2.6)');
deed('still', 'არსად გეჩქარება', 'Nowhere to be', 'გაჩერდი და ერთი წუთი უყურე ქალაქს.', 'Stop and watch the town for one minute.', s => s.stillT > 60, 'g.road();g.sim(62)');
deed('walk', 'ფეხით უფრო იაფია', 'Walking is cheaper', 'ჩამოდი და ორმოცდაათი ნაბიჯი გაიარე.', 'Get off and walk fifty steps.', s => s.walkD > 35, 'g.road();g.keys("KeyE");g.hold(["KeyW","ShiftLeft"],12)');
deed('night', 'ღამის ცვლა', 'Night shift', 'იარე ღამით.', 'Ride at night.', s => s.on && s.hour === 'night' && s.v > 3, 'g.hour("night");g.road();g.bike.v=6;g.sim(.6)');
deed('dawn', 'თონე უკვე ანთია', 'The bread oven is lit', 'იარე მზის ამოსვლისას.', 'Ride at sunrise.', s => s.on && s.hour === 'sunrise' && s.v > 3, 'g.hour("sunrise");g.road();g.bike.v=6;g.sim(.6)');
deed('km1', 'პირველი კილომეტრი', 'The first one', 'გაიარე კილომეტრი.', 'Ride a kilometre.', s => s.odo > 1000, 'g.bike.odo=1001;g.sim(.6)');
deed('km10', 'ხაჭაპური დაიმსახურე', 'You earned a khachapuri', 'გაიარე ათი კილომეტრი.', 'Ride ten kilometres.', s => s.odo > 10000, 'g.bike.odo=10001;g.sim(.6)');
deed('km42', 'ფილიპიდე ტირის', 'Pheidippides weeps', 'გაიარე 42.2 კილომეტრი. დღესვე სავალდებულო არ არის.', 'Ride 42.2 km. It need not be today.', s => s.odo > 42195, 'g.bike.odo=42200;g.sim(.6)');
deed('streets25', 'ტაქსისტი', 'Taxi driver', 'გაიარე ოცდახუთი სხვადასხვა ქუჩა.', 'Ride along twenty-five different streets.', s => s.streets >= 25, 'for(let i=0;i<60;i++){g.street(/ Street$/,i*7);g.sim(.3)}');
deed('photo', 'ჩიტი გამოფრინდება', 'Say khinkali', 'გადაიღე ფოტო.', 'Take a photo.', s => s.photos > 0, 'g.road();g.photo();g.menu(null);g.sim(.6)');
deed('nightphoto', 'ნუ აკანკალდები', 'Hold it steady', 'გადაიღე ფოტო ღამით.', 'Take a photo at night.', s => s.nightPhotos > 0, 'g.hour("night");g.road();g.photo();g.menu(null);g.sim(.6)');
deed('half', 'ნახევარი გზა', 'Halfway round', 'იპოვე ყველაფრის ნახევარი.', 'Find half of everything.', s => s.found >= Math.floor(F.length / 2), 'g.road();g.fill();g.sim(20)');
export const FINDS = F;
