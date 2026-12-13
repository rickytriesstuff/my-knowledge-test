import AsyncStorage from '@react-native-async-storage/async-storage';

export type QuestionCategory =
  | 'General'
  | 'Science'
  | 'Geography'
  | 'Pop Culture'
  | 'Sports'
  | 'History'
  | 'Nature & Arts';

export type QuizQuestion = {
  id: string;
  source: 'local' | 'trivia';
  category: QuestionCategory;
  prompt: string;
  options: string[];
  correctIndex: number;
  emoji: string;
};

type QuestionRow = [
  QuestionCategory,
  string,
  string,
  string,
  string,
  string,
  string,
];

const LOCAL_ROWS: QuestionRow[] = [
  ['General', '🎯', 'What is the largest mammal on Earth?', 'Blue whale', 'African elephant', 'Giraffe', 'Whale shark'],
  ['General', '🎯', 'How many sides does a hexagon have?', '6', '5', '7', '8'],
  ['General', '🎯', 'Which instrument has keys, pedals, and strings?', 'Piano', 'Harp', 'Accordion', 'Organ'],
  ['General', '🎯', 'What is the currency of Japan?', 'Yen', 'Won', 'Yuan', 'Baht'],
  ['General', '🎯', 'How many colors are traditionally in a rainbow?', '7', '5', '6', '8'],
  ['General', '🎯', 'Which metal is liquid at room temperature?', 'Mercury', 'Iron', 'Aluminum', 'Copper'],
  ['General', '🎯', 'What is the main ingredient in guacamole?', 'Avocado', 'Cucumber', 'Edamame', 'Green peas'],
  ['General', '🎯', 'What is the name for a word that reads the same backward and forward?', 'Palindrome', 'Anagram', 'Homonym', 'Acronym'],
  ['General', '🎯', 'How many minutes are in two hours?', '120', '100', '90', '150'],
  ['General', '🎯', 'Which board game features Boardwalk and Park Place?', 'Monopoly', 'Clue', 'Scrabble', 'Risk'],
  ['General', '🎯', 'What is the hardest natural substance?', 'Diamond', 'Quartz', 'Granite', 'Topaz'],
  ['General', '🎯', 'Which language has the most native speakers worldwide?', 'Mandarin Chinese', 'English', 'Spanish', 'Hindi'],
  ['General', '🎯', 'How many letters are in the English alphabet?', '26', '24', '25', '28'],
  ['General', '🎯', 'What do you call a baby goat?', 'Kid', 'Calf', 'Foal', 'Lamb'],
  ['General', '🎯', 'Which shape has three sides?', 'Triangle', 'Trapezoid', 'Pentagon', 'Rhombus'],
  ['General', '🎯', 'What is the largest ocean on Earth?', 'Pacific Ocean', 'Atlantic Ocean', 'Indian Ocean', 'Arctic Ocean'],
  ['General', '🎯', 'Which month has an extra day in a leap year?', 'February', 'January', 'March', 'December'],
  ['General', '🎯', 'What is the name of the fairy in Peter Pan?', 'Tinker Bell', 'Bluebell', 'Silvermist', 'Thumbelina'],
  ['General', '🎯', 'How many wheels does a standard tricycle have?', '3', '2', '4', '5'],
  ['General', '🎯', 'What is the opposite of a synonym?', 'Antonym', 'Homonym', 'Acronym', 'Pseudonym'],
  ['General', '🎯', 'Which unit is used to measure the strength of earthquakes?', 'Magnitude', 'Celsius', 'Decibel', 'Lumens'],
  ['General', '🎯', 'What is the name for a group of crows?', 'A murder', 'A flock', 'A pride', 'A colony'],
  ['General', '🎯', 'How many degrees are in a right angle?', '90', '45', '180', '360'],
  ['General', '🎯', 'What is the first name of Sherlock Holmes’s companion, Dr. Watson?', 'John', 'James', 'George', 'William'],
  ['General', '🎯', 'Which of these is a primary color of light?', 'Green', 'Yellow', 'Orange', 'Purple'],
  ['General', '🎯', 'What do bees collect from flowers to make honey?', 'Nectar', 'Pollen only', 'Sap', 'Dew'],
  ['General', '🎯', 'What is the fear of spiders called?', 'Arachnophobia', 'Acrophobia', 'Claustrophobia', 'Agoraphobia'],
  ['General', '🎯', 'Which chess piece can move in an L shape?', 'Knight', 'Bishop', 'Rook', 'Queen'],
  ['General', '🎯', 'How many days are in a standard non-leap year?', '365', '364', '366', '360'],
  ['General', '🎯', 'Which material is traditionally used to make a cello’s bow?', 'Horsehair', 'Cotton', 'Bamboo fiber', 'Silk'],

  ['Science', '🔬', 'Which planet is known as the Red Planet?', 'Mars', 'Venus', 'Jupiter', 'Mercury'],
  ['Science', '🔬', 'What gas do plants absorb from the atmosphere?', 'Carbon dioxide', 'Oxygen', 'Nitrogen', 'Hydrogen'],
  ['Science', '🔬', 'What is the chemical symbol for gold?', 'Au', 'Ag', 'Go', 'Gd'],
  ['Science', '🔬', 'How many bones are in the typical adult human body?', '206', '186', '216', '226'],
  ['Science', '🔬', 'What is the center of an atom called?', 'Nucleus', 'Electron', 'Proton cloud', 'Isotope'],
  ['Science', '🔬', 'Which force keeps planets in orbit around the Sun?', 'Gravity', 'Friction', 'Magnetism', 'Buoyancy'],
  ['Science', '🔬', 'What is the closest star to Earth?', 'The Sun', 'Proxima Centauri', 'Sirius', 'Alpha Centauri A'],
  ['Science', '🔬', 'At sea level, what is the boiling point of water in Celsius?', '100°C', '90°C', '110°C', '212°C'],
  ['Science', '🔬', 'Which part of a plant absorbs most water from the soil?', 'Roots', 'Leaves', 'Flowers', 'Stem'],
  ['Science', '🔬', 'What is the process by which a liquid becomes a gas called?', 'Evaporation', 'Condensation', 'Freezing', 'Sublimation'],
  ['Science', '🔬', 'Which blood cells help the body fight infections?', 'White blood cells', 'Red blood cells', 'Platelets', 'Plasma cells'],
  ['Science', '🔬', 'What is the largest organ of the human body?', 'Skin', 'Liver', 'Lungs', 'Small intestine'],
  ['Science', '🔬', 'Which vitamin can the body make when skin is exposed to sunlight?', 'Vitamin D', 'Vitamin A', 'Vitamin C', 'Vitamin K'],
  ['Science', '🔬', 'What is the chemical formula for water?', 'H₂O', 'CO₂', 'NaCl', 'O₂'],
  ['Science', '🔬', 'Which planet has the most prominent ring system?', 'Saturn', 'Neptune', 'Earth', 'Mars'],
  ['Science', '🔬', 'What is the basic unit of life?', 'Cell', 'Atom', 'Tissue', 'Organ'],
  ['Science', '🔬', 'Which scientist proposed the theory of general relativity?', 'Albert Einstein', 'Isaac Newton', 'Galileo Galilei', 'Niels Bohr'],
  ['Science', '🔬', 'What is the name of the molecule that carries genetic instructions?', 'DNA', 'ATP', 'RNA polymerase', 'Hemoglobin'],
  ['Science', '🔬', 'Which state of matter has a definite volume but no fixed shape?', 'Liquid', 'Solid', 'Gas', 'Plasma'],
  ['Science', '🔬', 'How many chambers are in the human heart?', '4', '2', '3', '5'],
  ['Science', '🔬', 'What is the pH of pure water at room temperature?', '7', '0', '5', '14'],
  ['Science', '🔬', 'Which planet is famous for its Great Red Spot?', 'Jupiter', 'Saturn', 'Mars', 'Uranus'],
  ['Science', '🔬', 'What is the study of fungi called?', 'Mycology', 'Ecology', 'Entomology', 'Geology'],
  ['Science', '🔬', 'Which particle has a negative electric charge?', 'Electron', 'Proton', 'Neutron', 'Photon'],
  ['Science', '🔬', 'What is the powerhouse of the cell?', 'Mitochondrion', 'Ribosome', 'Nucleus', 'Golgi apparatus'],
  ['Science', '🔬', 'What is the approximate speed of light in a vacuum?', '300,000 km/s', '30,000 km/s', '150,000 km/s', '3,000 km/s'],
  ['Science', '🔬', 'Which gas makes up most of Earth’s atmosphere?', 'Nitrogen', 'Oxygen', 'Carbon dioxide', 'Argon'],
  ['Science', '🔬', 'What is the change from a solid directly into a gas called?', 'Sublimation', 'Melting', 'Condensation', 'Deposition'],
  ['Science', '🔬', 'Which organs filter waste from the blood to make urine?', 'Kidneys', 'Lungs', 'Pancreas', 'Spleen'],
  ['Science', '🔬', 'How many planets are in our Solar System?', '8', '7', '9', '10'],

  ['Geography', '🌍', 'What is the capital city of Australia?', 'Canberra', 'Sydney', 'Melbourne', 'Perth'],
  ['Geography', '🌍', 'Which river flows through Egypt?', 'The Nile', 'The Congo', 'The Niger', 'The Zambezi'],
  ['Geography', '🌍', 'What is the largest hot desert in the world?', 'Sahara Desert', 'Gobi Desert', 'Arabian Desert', 'Kalahari Desert'],
  ['Geography', '🌍', 'Which country is home to the city of Kyoto?', 'Japan', 'China', 'South Korea', 'Thailand'],
  ['Geography', '🌍', 'What is the capital of Canada?', 'Ottawa', 'Toronto', 'Vancouver', 'Montreal'],
  ['Geography', '🌍', 'Which mountain is the highest above sea level?', 'Mount Everest', 'K2', 'Kangchenjunga', 'Lhotse'],
  ['Geography', '🌍', 'Which continent is the Amazon rainforest primarily in?', 'South America', 'Africa', 'Asia', 'North America'],
  ['Geography', '🌍', 'What is the smallest independent country by area?', 'Vatican City', 'Monaco', 'San Marino', 'Liechtenstein'],
  ['Geography', '🌍', 'Which sea separates Europe and Africa?', 'Mediterranean Sea', 'Baltic Sea', 'Caribbean Sea', 'Bering Sea'],
  ['Geography', '🌍', 'What is the capital of Brazil?', 'Brasília', 'Rio de Janeiro', 'São Paulo', 'Salvador'],
  ['Geography', '🌍', 'Which U.S. state is known as the Aloha State?', 'Hawaii', 'Florida', 'California', 'Alaska'],
  ['Geography', '🌍', 'Which country has a maple leaf on its national flag?', 'Canada', 'Austria', 'Denmark', 'Switzerland'],
  ['Geography', '🌍', 'What is the capital of Kenya?', 'Nairobi', 'Mombasa', 'Kampala', 'Addis Ababa'],
  ['Geography', '🌍', 'Which large island nation lies southeast of India?', 'Sri Lanka', 'Madagascar', 'Iceland', 'Cuba'],
  ['Geography', '🌍', 'Which U.S. state is the largest by area?', 'Alaska', 'Texas', 'California', 'Montana'],
  ['Geography', '🌍', 'What is the capital of Italy?', 'Rome', 'Milan', 'Venice', 'Florence'],
  ['Geography', '🌍', 'Which country is shaped like a boot?', 'Italy', 'Greece', 'Portugal', 'Croatia'],
  ['Geography', '🌍', 'On which continent is the country of Chile?', 'South America', 'Africa', 'Europe', 'Asia'],
  ['Geography', '🌍', 'What is the capital of Iceland?', 'Reykjavík', 'Oslo', 'Helsinki', 'Copenhagen'],
  ['Geography', '🌍', 'Which ocean lies between Africa and Australia?', 'Indian Ocean', 'Atlantic Ocean', 'Arctic Ocean', 'Pacific Ocean'],
  ['Geography', '🌍', 'Which country contains the ancient city of Petra?', 'Jordan', 'Egypt', 'Lebanon', 'Iraq'],
  ['Geography', '🌍', 'What is the capital of Spain?', 'Madrid', 'Barcelona', 'Seville', 'Valencia'],
  ['Geography', '🌍', 'Which African country is famous for the pyramids at Giza?', 'Egypt', 'Sudan', 'Morocco', 'Tunisia'],
  ['Geography', '🌍', 'What is the longest continental mountain range?', 'The Andes', 'The Rockies', 'The Alps', 'The Himalayas'],
  ['Geography', '🌍', 'Which country is home to the city of Marrakech?', 'Morocco', 'Algeria', 'Tunisia', 'Libya'],
  ['Geography', '🌍', 'What is the capital of New Zealand?', 'Wellington', 'Auckland', 'Christchurch', 'Dunedin'],
  ['Geography', '🌍', 'Which lake is the deepest in the world?', 'Lake Baikal', 'Lake Superior', 'Lake Victoria', 'Lake Tanganyika'],
  ['Geography', '🌍', 'Which country has the most natural lakes?', 'Canada', 'Finland', 'Russia', 'United States'],
  ['Geography', '🌍', 'What is the capital of South Korea?', 'Seoul', 'Busan', 'Incheon', 'Daegu'],
  ['Geography', '🌍', 'Which strait separates Spain and Morocco?', 'Strait of Gibraltar', 'Strait of Hormuz', 'Bosphorus', 'Dover Strait'],

  ['Pop Culture', '🎬', 'What is the name of the kingdom in Disney’s Frozen?', 'Arendelle', 'Corona', 'Agrabah', 'Atlantica'],
  ['Pop Culture', '🎬', 'Which superhero is also known as the Dark Knight?', 'Batman', 'Iron Man', 'Spider-Man', 'Superman'],
  ['Pop Culture', '🎬', 'What is the name of Harry Potter’s school?', 'Hogwarts', 'Durmstrang', 'Beauxbatons', 'Ilvermorny'],
  ['Pop Culture', '🎬', 'Which TV sitcom features the coffee shop Central Perk?', 'Friends', 'Seinfeld', 'The Office', 'How I Met Your Mother'],
  ['Pop Culture', '🎬', 'What is the name of the toy cowboy in Toy Story?', 'Woody', 'Buzz', 'Rex', 'Andy'],
  ['Pop Culture', '🎬', 'Which fictional city is Superman most associated with?', 'Metropolis', 'Gotham City', 'Star City', 'Central City'],
  ['Pop Culture', '🎬', 'What is the name of the snowman in Frozen?', 'Olaf', 'Sven', 'Kristoff', 'Hans'],
  ['Pop Culture', '🎬', 'In Star Wars, what is the name of Han Solo’s ship?', 'Millennium Falcon', 'X-wing', 'Slave I', 'Star Destroyer'],
  ['Pop Culture', '🎬', 'Which band released the album Abbey Road?', 'The Beatles', 'The Rolling Stones', 'Queen', 'The Who'],
  ['Pop Culture', '🎬', 'What is the name of the fictional African nation in Black Panther?', 'Wakanda', 'Genosha', 'Latveria', 'Sokovia'],
  ['Pop Culture', '🎬', 'Who is the main character in The Legend of Zelda games?', 'Link', 'Zelda', 'Ganondorf', 'Epona'],
  ['Pop Culture', '🎬', 'Which animated family lives at 742 Evergreen Terrace?', 'The Simpsons', 'The Griffins', 'The Belchers', 'The Pickles'],
  ['Pop Culture', '🎬', 'What is the name of the kingdom in Disney’s Tangled?', 'Corona', 'Arendelle', 'DunBroch', 'Atlantica'],
  ['Pop Culture', '🎬', 'Which singer is known as the “Queen of Pop”?', 'Madonna', 'Celine Dion', 'Adele', 'Cher'],
  ['Pop Culture', '🎬', 'Which film features the quote “I’ll be back”?', 'The Terminator', 'Predator', 'RoboCop', 'Total Recall'],
  ['Pop Culture', '🎬', 'What is the name of the hobbit played by Elijah Wood in the Lord of the Rings films?', 'Frodo Baggins', 'Bilbo Baggins', 'Samwise Gamgee', 'Pippin Took'],
  ['Pop Culture', '🎬', 'Which video game character is a plumber who wears a red cap?', 'Mario', 'Sonic', 'Kirby', 'Mega Man'],
  ['Pop Culture', '🎬', 'What is the name of the coffee-loving detective in the game series Ace Attorney?', 'Phoenix Wright', 'Miles Edgeworth', 'Apollo Justice', 'Frank Sahwit'],
  ['Pop Culture', '🎬', 'Which singer released the album 1989?', 'Taylor Swift', 'Katy Perry', 'Lady Gaga', 'Rihanna'],
  ['Pop Culture', '🎬', 'What is the name of the dragon in Mulan?', 'Mushu', 'Haku', 'Sisu', 'Toothless'],
  ['Pop Culture', '🎬', 'Which fictional detective lives at 221B Baker Street?', 'Sherlock Holmes', 'Hercule Poirot', 'Miss Marple', 'Sam Spade'],
  ['Pop Culture', '🎬', 'Which series features the fictional continent of Westeros?', 'Game of Thrones', 'The Witcher', 'The Wheel of Time', 'Shadow and Bone'],
  ['Pop Culture', '🎬', 'What is the name of the kingdom in The Lion King?', 'Pride Lands', 'Neverland', 'Far Far Away', 'Hundred Acre Wood'],
  ['Pop Culture', '🎬', 'Which artist painted the Mona Lisa?', 'Leonardo da Vinci', 'Pablo Picasso', 'Vincent van Gogh', 'Claude Monet'],
  ['Pop Culture', '🎬', 'Who is the singer of the song “Thriller”?', 'Michael Jackson', 'Prince', 'Stevie Wonder', 'Lionel Richie'],
  ['Pop Culture', '🎬', 'Which Pixar film features a robot named WALL-E?', 'WALL-E', 'Up', 'Cars', 'Coco'],
  ['Pop Culture', '🎬', 'What is the name of the school attended by Wednesday Addams in the 2022 series?', 'Nevermore Academy', 'Hogwarts', 'Baxter High', 'Beacon Hills High'],
  ['Pop Culture', '🎬', 'Which fictional archaeologist is played by Harrison Ford?', 'Indiana Jones', 'Rick O’Connell', 'Alan Grant', 'Jack Ryan'],
  ['Pop Culture', '🎬', 'What is the name of the yellow Pokémon mascot?', 'Pikachu', 'Eevee', 'Jigglypuff', 'Psyduck'],
  ['Pop Culture', '🎬', 'Which film series features the character Dominic Toretto?', 'Fast & Furious', 'Mission: Impossible', 'The Expendables', 'Bad Boys'],

  ['Sports', '🏆', 'How many players from one team are on the field in soccer?', '11', '9', '10', '12'],
  ['Sports', '🏆', 'In tennis, what word means a score of zero?', 'Love', 'Nil', 'Blank', 'Deuce'],
  ['Sports', '🏆', 'How many rings are on the Olympic symbol?', '5', '4', '6', '7'],
  ['Sports', '🏆', 'Which sport uses a shuttlecock?', 'Badminton', 'Squash', 'Table tennis', 'Lacrosse'],
  ['Sports', '🏆', 'How many points is a touchdown worth before the extra point?', '6', '3', '7', '5'],
  ['Sports', '🏆', 'In basketball, how many points is a free throw worth?', '1', '2', '3', '4'],
  ['Sports', '🏆', 'Which country hosts the annual Tour de France cycling race?', 'France', 'Belgium', 'Italy', 'Spain'],
  ['Sports', '🏆', 'What color jersey is worn by the overall leader of the Tour de France?', 'Yellow', 'Green', 'Red', 'White'],
  ['Sports', '🏆', 'How many strikes make an out in baseball?', '3', '2', '4', '5'],
  ['Sports', '🏆', 'Which sport is played at Wimbledon?', 'Tennis', 'Cricket', 'Golf', 'Croquet'],
  ['Sports', '🏆', 'In golf, what is one stroke under par called?', 'Birdie', 'Bogey', 'Eagle', 'Albatross'],
  ['Sports', '🏆', 'Which sport uses the terms “scrum” and “try”?', 'Rugby', 'Field hockey', 'Water polo', 'American football'],
  ['Sports', '🏆', 'How long is a standard outdoor marathon?', '42.195 km', '40 km', '45 km', '50 km'],
  ['Sports', '🏆', 'Which country won the first FIFA World Cup in 1930?', 'Uruguay', 'Brazil', 'Italy', 'Argentina'],
  ['Sports', '🏆', 'Which sport has positions called pitcher and catcher?', 'Baseball', 'Cricket', 'Softball only', 'Rounders'],
  ['Sports', '🏆', 'What is the maximum score with one dart in standard darts?', '60', '50', '80', '100'],
  ['Sports', '🏆', 'Which swimming stroke is named after an insect?', 'Butterfly', 'Freestyle', 'Backstroke', 'Breaststroke'],
  ['Sports', '🏆', 'How many players per side are on court in volleyball?', '6', '5', '7', '8'],
  ['Sports', '🏆', 'Which sport awards the Stanley Cup?', 'Ice hockey', 'Basketball', 'Baseball', 'American football'],
  ['Sports', '🏆', 'In which sport would you perform a slam dunk?', 'Basketball', 'Volleyball', 'Handball', 'Netball'],
  ['Sports', '🏆', 'What is the highest possible break in snooker?', '147', '100', '155', '180'],
  ['Sports', '🏆', 'How many bases are on a standard baseball diamond?', '4', '3', '5', '6'],
  ['Sports', '🏆', 'Which sport features a pommel horse?', 'Artistic gymnastics', 'Fencing', 'Wrestling', 'Equestrian'],
  ['Sports', '🏆', 'What is the name of the championship game of the NFL?', 'Super Bowl', 'World Series', 'Grey Cup', 'Rose Bowl'],
  ['Sports', '🏆', 'In boxing, what is a victory by KO?', 'Knockout', 'Kick out', 'Key offense', 'Knock over'],
  ['Sports', '🏆', 'Which country is strongly associated with the martial art of judo?', 'Japan', 'Thailand', 'Brazil', 'China'],
  ['Sports', '🏆', 'How many holes are played in a standard round of golf?', '18', '9', '12', '24'],
  ['Sports', '🏆', 'Which race is held annually at the Indianapolis Motor Speedway?', 'Indianapolis 500', 'Daytona 500', 'Monaco Grand Prix', 'Le Mans 24 Hours'],
  ['Sports', '🏆', 'What is the name of the area where a sumo match takes place?', 'Dohyō', 'Tatami', 'Dojo', 'Ring'],
  ['Sports', '🏆', 'Which sport features a foil, épée, and sabre?', 'Fencing', 'Archery', 'Gymnastics', 'Skiing'],

  ['History', '🏛️', 'In which year did the Berlin Wall fall?', '1989', '1987', '1991', '1979'],
  ['History', '🏛️', 'Who was the first president of the United States?', 'George Washington', 'Thomas Jefferson', 'John Adams', 'James Madison'],
  ['History', '🏛️', 'Which ancient civilization built Machu Picchu?', 'The Inca', 'The Maya', 'The Aztecs', 'The Olmecs'],
  ['History', '🏛️', 'Who was the first person to walk on the Moon?', 'Neil Armstrong', 'Buzz Aldrin', 'Yuri Gagarin', 'Michael Collins'],
  ['History', '🏛️', 'Which ship sank on its maiden voyage in 1912?', 'Titanic', 'Lusitania', 'Britannic', 'Endurance'],
  ['History', '🏛️', 'The ancient city of Troy is in which modern-day country?', 'Turkey', 'Greece', 'Italy', 'Egypt'],
  ['History', '🏛️', 'Who was known as the Maid of Orléans?', 'Joan of Arc', 'Eleanor of Aquitaine', 'Catherine de’ Medici', 'Marie Antoinette'],
  ['History', '🏛️', 'Which document was signed in 1215 to limit the English king’s power?', 'Magna Carta', 'Bill of Rights', 'Petition of Right', 'Domesday Book'],
  ['History', '🏛️', 'What was the name of the writing system used in ancient Egypt?', 'Hieroglyphs', 'Cuneiform', 'Linear B', 'Sanskrit'],
  ['History', '🏛️', 'Which city was divided by a wall during the Cold War?', 'Berlin', 'Vienna', 'Prague', 'Warsaw'],
  ['History', '🏛️', 'Who was the first woman to fly solo across the Atlantic Ocean?', 'Amelia Earhart', 'Bessie Coleman', 'Harriet Quimby', 'Jacqueline Cochran'],
  ['History', '🏛️', 'In which year did World War II end?', '1945', '1944', '1946', '1939'],
  ['History', '🏛️', 'Which Roman city was buried by the eruption of Mount Vesuvius?', 'Pompeii', 'Carthage', 'Athens', 'Sparta'],
  ['History', '🏛️', 'Who was the first emperor of Rome?', 'Augustus', 'Julius Caesar', 'Nero', 'Tiberius'],
  ['History', '🏛️', 'The Renaissance began in which country?', 'Italy', 'France', 'England', 'Germany'],
  ['History', '🏛️', 'Which U.S. document begins with “We the People”?', 'The Constitution', 'The Declaration of Independence', 'The Emancipation Proclamation', 'The Articles of Confederation'],
  ['History', '🏛️', 'Who led India’s nonviolent independence movement?', 'Mahatma Gandhi', 'Jawaharlal Nehru', 'Subhas Chandra Bose', 'Sardar Patel'],
  ['History', '🏛️', 'Which explorer’s 1492 voyage reached the Caribbean?', 'Christopher Columbus', 'Ferdinand Magellan', 'Vasco da Gama', 'Amerigo Vespucci'],
  ['History', '🏛️', 'Which ancient Greek city-state is often called the birthplace of democracy?', 'Athens', 'Sparta', 'Corinth', 'Thebes'],
  ['History', '🏛️', 'Who was the first woman to win a Nobel Prize?', 'Marie Curie', 'Bertha von Suttner', 'Selma Lagerlöf', 'Jane Addams'],
  ['History', '🏛️', 'Which empire built the road system centered on Cusco?', 'Inca Empire', 'Roman Empire', 'Mongol Empire', 'Byzantine Empire'],
  ['History', '🏛️', 'What was the name of the first artificial satellite launched in 1957?', 'Sputnik 1', 'Explorer 1', 'Vostok 1', 'Luna 1'],
  ['History', '🏛️', 'Which French leader became emperor in 1804?', 'Napoleon Bonaparte', 'Louis XIV', 'Charles de Gaulle', 'Robespierre'],
  ['History', '🏛️', 'What was the name of the trade route connecting China with the Mediterranean?', 'Silk Road', 'Spice Route', 'Amber Road', 'Royal Road'],
  ['History', '🏛️', 'Which queen ruled ancient Egypt alongside her brother Ptolemy XIII?', 'Cleopatra VII', 'Nefertiti', 'Hatshepsut', 'Sobekneferu'],
  ['History', '🏛️', 'In which year did the American Declaration of Independence pass?', '1776', '1783', '1789', '1812'],
  ['History', '🏛️', 'Which civilization developed cuneiform writing?', 'Sumerians', 'Romans', 'Phoenicians', 'Minoans'],
  ['History', '🏛️', 'Which South African leader was released from prison in 1990?', 'Nelson Mandela', 'Desmond Tutu', 'F. W. de Klerk', 'Steve Biko'],
  ['History', '🏛️', 'Which empire was ruled from Constantinople for more than a thousand years?', 'Byzantine Empire', 'Ottoman Empire', 'Macedonian Empire', 'Persian Empire'],
  ['History', '🏛️', 'Who painted the ceiling of the Sistine Chapel?', 'Michelangelo', 'Raphael', 'Donatello', 'Leonardo da Vinci'],

  ['Nature & Arts', '🌿', 'What is the fastest land animal?', 'Cheetah', 'Lion', 'Pronghorn', 'Greyhound'],
  ['Nature & Arts', '🌿', 'Which bird is famous for its ability to mimic human speech?', 'Parrot', 'Penguin', 'Flamingo', 'Albatross'],
  ['Nature & Arts', '🌿', 'What is the largest species of big cat?', 'Tiger', 'Lion', 'Jaguar', 'Leopard'],
  ['Nature & Arts', '🌿', 'Which tree produces acorns?', 'Oak', 'Maple', 'Birch', 'Pine'],
  ['Nature & Arts', '🌿', 'How many arms does an octopus have?', '8', '6', '10', '12'],
  ['Nature & Arts', '🌿', 'What is the name for an animal that eats both plants and meat?', 'Omnivore', 'Herbivore', 'Carnivore', 'Detritivore'],
  ['Nature & Arts', '🌿', 'Which animal is the tallest living land animal?', 'Giraffe', 'Ostrich', 'Elephant', 'Camel'],
  ['Nature & Arts', '🌿', 'What is the main pigment that makes most leaves appear green?', 'Chlorophyll', 'Melanin', 'Carotene', 'Keratin'],
  ['Nature & Arts', '🌿', 'Which flower is traditionally associated with the Netherlands?', 'Tulip', 'Rose', 'Daffodil', 'Orchid'],
  ['Nature & Arts', '🌿', 'Which mammal lays eggs?', 'Platypus', 'Dolphin', 'Kangaroo', 'Armadillo'],
  ['Nature & Arts', '🌿', 'What is the name for molten rock beneath Earth’s surface?', 'Magma', 'Lava', 'Basalt', 'Ash'],
  ['Nature & Arts', '🌿', 'Which artist painted The Starry Night?', 'Vincent van Gogh', 'Claude Monet', 'Edvard Munch', 'Paul Cézanne'],
  ['Nature & Arts', '🌿', 'Which instrument is Yo-Yo Ma famous for playing?', 'Cello', 'Violin', 'Piano', 'Trumpet'],
  ['Nature & Arts', '🌿', 'What is the art of beautiful handwriting called?', 'Calligraphy', 'Typography', 'Cartography', 'Lithography'],
  ['Nature & Arts', '🌿', 'Which animal is known for changing color to blend in?', 'Chameleon', 'Meerkat', 'Tapir', 'Capybara'],
  ['Nature & Arts', '🌿', 'What is the largest living bird?', 'Ostrich', 'Emu', 'Cassowary', 'Emperor penguin'],
  ['Nature & Arts', '🌿', 'Which ocean animal has three hearts?', 'Octopus', 'Shark', 'Sea turtle', 'Dolphin'],
  ['Nature & Arts', '🌿', 'Which famous sculptor created David in Florence?', 'Michelangelo', 'Bernini', 'Donatello', 'Auguste Rodin'],
  ['Nature & Arts', '🌿', 'What type of animal is a Komodo dragon?', 'Lizard', 'Snake', 'Crocodile', 'Tortoise'],
  ['Nature & Arts', '🌿', 'What is the name of the process by which caterpillars become butterflies?', 'Metamorphosis', 'Pollination', 'Migration', 'Hibernation'],
  ['Nature & Arts', '🌿', 'Which art movement is Salvador Dalí associated with?', 'Surrealism', 'Cubism', 'Impressionism', 'Baroque'],
  ['Nature & Arts', '🌿', 'What is the largest living species of penguin?', 'Emperor penguin', 'King penguin', 'Gentoo penguin', 'Macaroni penguin'],
  ['Nature & Arts', '🌿', 'What do you call a young swan?', 'Cygnet', 'Fledgling', 'Duckling', 'Gosling'],
  ['Nature & Arts', '🌿', 'Which animal is a member of the camel family and native to South America?', 'Llama', 'Yak', 'Bison', 'Antelope'],
  ['Nature & Arts', '🌿', 'Which of these is a percussion instrument?', 'Xylophone', 'Clarinet', 'Flute', 'Oboe'],
  ['Nature & Arts', '🌿', 'What type of rock forms when magma or lava cools?', 'Igneous', 'Sedimentary', 'Metamorphic', 'Limestone'],
  ['Nature & Arts', '🌿', 'Which bird is often used as a symbol of peace?', 'Dove', 'Raven', 'Falcon', 'Crow'],
  ['Nature & Arts', '🌿', 'What is the name of the Japanese art of paper folding?', 'Origami', 'Ikebana', 'Bonsai', 'Kintsugi'],
  ['Nature & Arts', '🌿', 'Which animal is famous for building dams?', 'Beaver', 'Otter', 'Mink', 'Muskrat'],
  ['Nature & Arts', '🌿', 'Which painter is known for the water lilies series?', 'Claude Monet', 'Georges Seurat', 'Henri Matisse', 'Paul Gauguin'],
];

const CACHE_KEY = '@my-knowledge-test/opentdb-cache-v1';
const SEEN_KEY = '@my-knowledge-test/seen-questions-v1';
const SESSION_SIZE = 10;

const CATEGORY_EMOJI: Record<QuestionCategory, string> = {
  General: '🎯',
  Science: '🔬',
  Geography: '🌍',
  'Pop Culture': '🎬',
  Sports: '🏆',
  History: '🏛️',
  'Nature & Arts': '🌿',
};

function hash(value: string): string {
  let result = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    result = Math.imul(result ^ value.charCodeAt(index), 16777619);
  }
  return (result >>> 0).toString(36);
}

function shuffle<T>(values: T[]): T[] {
  const shuffled = [...values];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }
  return shuffled;
}

function fromRow(row: QuestionRow): QuizQuestion {
  const [category, emoji, prompt, answer, ...incorrect] = row;
  const options = shuffle([answer, ...incorrect]);
  return {
    id: `question-${hash(prompt.toLowerCase().trim())}`,
    source: 'local',
    category,
    prompt,
    options,
    correctIndex: options.indexOf(answer),
    emoji,
  };
}

function isQuestion(value: unknown): value is QuizQuestion {
  if (typeof value !== 'object' || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.id === 'string' &&
    (candidate.source === 'local' || candidate.source === 'trivia') &&
    typeof candidate.prompt === 'string' &&
    Array.isArray(candidate.options) &&
    candidate.options.length === 4 &&
    candidate.options.every((option) => typeof option === 'string') &&
    typeof candidate.correctIndex === 'number' &&
    candidate.correctIndex >= 0 &&
    candidate.correctIndex < 4 &&
    typeof candidate.emoji === 'string' &&
    typeof candidate.category === 'string' &&
    Object.prototype.hasOwnProperty.call(CATEGORY_EMOJI, candidate.category)
  );
}

function decodeHtml(text: string): string {
  const named: Record<string, string> = {
    amp: '&',
    apos: "'",
    bull: '•',
    eacute: 'é',
    hellip: '…',
    lt: '<',
    mdash: '—',
    nbsp: ' ',
    quot: '"',
    rsquo: '’',
    trade: '™',
    gt: '>',
  };
  return text.replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (entity, code: string) => {
    if (code[0] === '#') {
      const number = code[1].toLowerCase() === 'x'
        ? Number.parseInt(code.slice(2), 16)
        : Number.parseInt(code.slice(1), 10);
      return Number.isInteger(number) && number >= 0 && number <= 0x10ffff
        ? String.fromCodePoint(number)
        : entity;
    }
    return named[code.toLowerCase()] ?? entity;
  });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function categoryFromApi(value: string): QuestionCategory {
  const category = value.toLowerCase();
  if (category.includes('science') || category.includes('computer')) return 'Science';
  if (category.includes('geography')) return 'Geography';
  if (category.includes('entertainment') || category.includes('film') || category.includes('music')) return 'Pop Culture';
  if (category.includes('sport')) return 'Sports';
  if (category.includes('history') || category.includes('mythology')) return 'History';
  if (category.includes('animal') || category.includes('art')) return 'Nature & Arts';
  return 'General';
}

async function fetchTriviaQuestions(): Promise<QuizQuestion[]> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 9000);
  try {
    const response = await fetch(
      'https://opentdb.com/api.php?amount=10&type=multiple',
      { signal: controller.signal },
    );
    if (!response.ok) throw new Error(`Open Trivia Database returned ${response.status}.`);
    const payload: unknown = await response.json();
    if (!isRecord(payload) || payload.response_code !== 0 || !Array.isArray(payload.results)) {
      throw new Error('Open Trivia Database returned an invalid response.');
    }

    return payload.results.flatMap((item): QuizQuestion[] => {
      if (
        !isRecord(item) ||
        typeof item.question !== 'string' ||
        typeof item.correct_answer !== 'string' ||
        typeof item.category !== 'string' ||
        !Array.isArray(item.incorrect_answers) ||
        item.incorrect_answers.length !== 3 ||
        !item.incorrect_answers.every((answer) => typeof answer === 'string')
      ) {
        return [];
      }

      const prompt = decodeHtml(item.question);
      const answer = decodeHtml(item.correct_answer);
      const options = shuffle([answer, ...item.incorrect_answers.map((option) => decodeHtml(option))]);
      return [{
        id: `question-${hash(prompt.toLowerCase().trim())}`,
        source: 'trivia',
        category: categoryFromApi(item.category),
        prompt,
        options,
        correctIndex: options.indexOf(answer),
        emoji: CATEGORY_EMOJI[categoryFromApi(item.category)],
      }];
    });
  } finally {
    clearTimeout(timeout);
  }
}

async function readQuestionCache(): Promise<QuizQuestion[]> {
  const raw = await AsyncStorage.getItem(CACHE_KEY);
  if (!raw) return [];
  const parsed: unknown = JSON.parse(raw);
  if (!Array.isArray(parsed)) return [];
  return parsed.filter(isQuestion);
}

async function readSeenIds(): Promise<Set<string>> {
  const raw = await AsyncStorage.getItem(SEEN_KEY);
  if (!raw) return new Set();
  const parsed: unknown = JSON.parse(raw);
  return new Set(Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : []);
}

export async function makeQuestionSession(): Promise<{
  questions: QuizQuestion[];
  message: string | null;
}> {
  const [cached, seen] = await Promise.all([readQuestionCache(), readSeenIds()]);
  const byId = new Map<string, QuizQuestion>();
  for (const question of [...LOCAL_ROWS.map(fromRow), ...cached]) byId.set(question.id, question);

  let candidates = [...byId.values()].filter((question) => !seen.has(question.id));
  let message: string | null = null;
  const unusedTriviaCount = candidates.filter((question) => question.source === 'trivia').length;
  if (unusedTriviaCount < SESSION_SIZE) {
    try {
      const freshQuestions = await fetchTriviaQuestions();
      for (const question of freshQuestions) {
        byId.set(question.id, question);
      }
      candidates = [...byId.values()].filter((question) => !seen.has(question.id));
      await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(
        [...byId.values()].filter((question) => question.source === 'trivia'),
      ));
    } catch (error) {
      message = error instanceof Error && error.name !== 'AbortError'
        ? 'Offline mode: using your saved question bank.'
        : 'Taking a little longer to connect. Playing from your saved question bank.';
    }
  } else if (cached.length > 0) {
    message = 'Fresh questions ready from your saved quiz cache.';
  }

  if (candidates.length < SESSION_SIZE) {
    seen.clear();
    candidates = [...byId.values()];
    message = 'You’ve completed this question rotation — refreshing your favorites!';
  }

  const triviaQuestions = shuffle(candidates.filter((question) => question.source === 'trivia')).slice(0, 5);
  const localQuestions = shuffle(candidates.filter((question) => question.source === 'local'))
    .slice(0, SESSION_SIZE - triviaQuestions.length);
  const selectedQuestions = shuffle([...triviaQuestions, ...localQuestions]);
  if (selectedQuestions.length < SESSION_SIZE) {
    const alreadySelected = new Set(selectedQuestions.map((question) => question.id));
    selectedQuestions.push(
      ...shuffle(candidates.filter((question) => !alreadySelected.has(question.id)))
        .slice(0, SESSION_SIZE - selectedQuestions.length),
    );
  }
  const questions = selectedQuestions.map((question) => {
    const options = shuffle(question.options);
    return { ...question, options, correctIndex: options.indexOf(question.options[question.correctIndex]) };
  });
  for (const question of questions) seen.add(question.id);
  await AsyncStorage.setItem(SEEN_KEY, JSON.stringify([...seen]));
  return { questions, message };
}

export const BUILT_IN_QUESTION_COUNT = LOCAL_ROWS.length;
