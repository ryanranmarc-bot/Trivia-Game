const friends = [
    {
        id: "Friends-1",
        show: "Friends",
        difficulty: "Easy",
        question: "What is Joey's catchphrase?",
        answer: "How you doin?"
    },
    {
        id: "Friends-2",
        category: "Friends",
        difficulty: "Easy",
        question: "What is Ross's profession?",
        answer: "Paleontologist"
    },
    {
        id: "Friends-3",
        category: "Friends",
        difficulty: "Easy",
        question: "What instrument does Phoebe play?",
        answer: "Guitar"
    },
    {
        id: "Friends-4",
        category: "Friends",
        difficulty: "Easy",
        question: "What coffee shop do the friends spend most of their time in?",
        answer: "Central Perk"
    },
    {
        id: "Friends-5",
        category: "Friends",
        difficulty: "Medium",
        question: "What is the name of Ross and Monica's dog when they were kids?",
        answer: "Chi-Chi"
    },
    {
        id: "Friends-6",
        category: "Friends",
        difficulty: "Easy",
        question: "At the beginning of the show, who left the altar?",
        answer: "Rachel Green"
    },
    {
        id: "Friends-7",
        category: "Friends",
        difficulty: "Easy",
        question: "What is Chandler Bing's middle name?",
        answer: "Muriel"
    },
    {
        id: "Friends-8",
        category: "Friends",
        difficulty: "Easy",
        question: "What holiday does Chandler say he hates?",
        answer: "Thanksgiving"
    },
    {
        id: "Friends-9",
        category: "Friends",
        difficulty: "Easy",
        question: "What is Monica's profession?",
        answer: "Chef"
    },
    {
        id: "Friends-10",
        category: "Friends",
        difficulty: "Easy",
        question: "What color is Monica's apartment?",
        answer: "Purple"
    },
    {
        id: "Friends-11",
        category: "Friends",
        difficulty: "Hard",
        question: "What is the name of Chandler and Joey's pet chick?",
        answer: "The Chick"
    },
    {
        id: "Friends-12",
        category: "Friends",
        difficulty: "Easy",
        question: "What is the name of Ross's pet monkey?",
        answer: "Marcel"
    },
    {
        id: "Friends-13",
        category: "Friends",
        difficulty: "Medium",
        question: "What was the name of Phoebe's fake roommate?",
        answer: "Denise"
    },
    {
        id: "Friends-14",
        category: "Friends",
        difficulty: "Medium",
        question: "What fake name does Phoebe often use?",
        answer: "Regina Phalange"
    },
    {

        id: "Friends-15",
        category: "Friends",
        difficulty: "Easy",
        question: "What is Joey's profession?",
        answer: "Actor"
    },
    {

        id: "Friends-16",
        category: "Friends",
        difficulty: "Easy",
        question: "Which two characters are siblings?",
        answer: "Monica and Ross"
    },
    {

        id: "Friends-17",
        category: "Friends",
        difficulty: "Medium",
        question: "Who was the actor that played Rachel's youngest sister?",
        answer: "Reese Witherspoon"
    },
    {

        id: "Friends-18",
        category: "Friends",
        difficulty: "Easy",
        question: "What is Phoebe's twin sister's name?",
        answer: "Ursula"
    },
    {
        id: "Friends-19",
        category: "Friends",
        difficulty: "Easy",
        question: "What is Rachel's last name?",
        answer: "Green"
    },
    {
        id: "Friends-20",
        category: "Friends",
        difficulty: "Easy",
        question: "What is Phoebe's last name?",
        answer: "Buffay"
    },
    {
        id: "Friends-21",
        category: "Friends",
        difficulty: "Hard",
        question: "What is Chandler's job for much of the series?",
        answer: "Statistical analysis and data reconfiguration"
    },
    {
        id: "Friends-22",
        category: "Friends",
        difficulty: "Easy",
        question: "What is the name of Ross's second wife?",
        answer: "Emily"
    },
    {
        id: "Friends-23",
        category: "Friends",
        difficulty: "Easy",
        question: "What is the name of Joey's stuffed penguin?",
        answer: "Hugsy"
    },
    {
        id: "Friends-24",
        category: "Friends",
        difficulty: "Easy",
        question: "What is the name of Monica's older brother?",
        answer: "Ross"
    },
    {
        id: "Friends-25",
        category: "Friends",
        difficulty: "Easy",
        question: "What is the name of Phoebe's husband?",
        answer: "Mike Hannigan"
    },
    {
        id: "Friends-26",
        category: "Friends",
        difficulty: "Easy",
        question: "What is the name of Joey's soap opera character on Days of Our Lives?",
        answer: "Dr. Drake Ramoray"
    },
    {
        id: "Friends-27",
        category: "Friends",
        difficulty: "Easy",
        question: "What is the name of Ross's son?",
        answer: "Ben"
    },
    {
        id: "Friends-28",
        category: "Friends",
        difficulty: "Medium",
        question: "What is the name of Monica's restaurant in the later seasons?",
        answer: "Alessandro's"
    },
    {
        id: "Friends-29",
        category: "Friends",
        difficulty: "Easy",
        question: "Which character is known for being extremely organized and competitive?",
        answer: "Monica"
    },
    {
        id: "Friends-30",
        category: "Friends",
        difficulty: "Hard",
        question: "What is the name of the street where the friends live?",
        answer: "They live on Bedford Street"
    },
    {
        id: "Friends-31",
        category: "Friends",
        difficulty: "Easy",
        question: "Who does Rachel marry in Las Vegas?",
        answer: "Ross"
    },
    {
        id: "Friends-32",
        category: "Friends",
        difficulty: "Medium",
        question: "What is the name of Joey's sister who becomes pregnant?",
        answer: "Dina"
    },
    {
        id: "Friends-33",
        category: "Friends",
        difficulty: "Easy",
        question: "What is the name of Ross's second child?",
        answer: "Emma"
    },
    {
        id: "Friends-34",
        category: "Friends",
        difficulty: "Easy",
        question: "Which character famously says, 'We were on a break!'?",
        answer: "Ross"
    },
    {
        id: "Friends-35",
        category: "Friends",
        difficulty: "Easy",
        question: "What is the name of the soap opera Joey stars in?",
        answer: "Days of Our Lives"
    },
    {
        id: "Friends-36",
        category: "Friends",
        difficulty: "Easy",
        question: "Which two characters get married?",
        answer: "Monica and Chandler"
    },
    {
        id: "Friends-37",
        category: "Friends",
        difficulty: "Easy",
        question: "What is the name of the coffee shop where Gunther works?",
        answer: "Central Perk"
    },
    {
        id: "Friends-38",
        category: "Friends",
        difficulty: "Easy",
        question: "What city do the six friends live in?",
        answer: "New York City"
    },
    {
        id: "Friends-39",
        category: "Friends",
        difficulty: "Medium",
        question: "What is the name of Phoebe's biological mother?",
        answer: "Phoebe Abbott"
    },
    {
        id: "Friends-40",
        category: "Friends",
        difficulty: "Medium",
        question: "What is the name of Joey's talent agent?",
        answer: "Estelle Leonard"
    },
    {
        id: "Friends-41",
        category: "Friends",
        difficulty: "Hard",
        question: "What is Ross's middle name?",
        answer: "Eustace"
    },
    {
        id: "Friends-42",
        category: "Friends",
        difficulty: "Medium",
        question: "What are the names of Phoebe's three younger half-siblings?",
        answer: "Frank Jr., Leslie, and Chandler"
    },
    {
        id: "Friends-43",
        category: "Friends",
        difficulty: "Hard",
        question: "What is the name of Phoebe's first husband?",
        answer: "Duncan"
    },
    {
        id: "Friends-44",
        category: "Friends",
        difficulty: "Hard",
        question: "What is the full name of Ross's second wife?",
        answer: "Emily Waltham"
    },
    {
        id: "Friends-45",
        category: "Friends",
        difficulty: "Hard",
        question: "What is the name of the restaurant where Monica works before becoming head chef at Alessandro's?",
        answer: "Moondance Diner"
    },
    {
        id: "Friends-46",
        category: "Friends",
        difficulty: "Medium",
        question: "What is the name of the man who helps Rachel get her job at Bloomingdale's?",
        answer: "Mark Robinson"
    },
    {
        id: "Friends-47",
        category: "Friends",
        difficulty: "Medium",
        question: "What is the name of Rachel's boss at Bloomingdale's?",
        answer: "Joanna"
    },
    {
        id: "Friends-48",
        category: "Friends",
        difficulty: "Medium",
        question: "Who is the actor that plays Ross's girlfriend Charlie Wheeler?",
        answer: "Aisha Tyler"
    },
    {
        id: "Friends-49",
        category: "Friends",
        difficulty: "Medium",
        question: "What is the name of Chandler's father, who performs in Las Vegas?",
        answer: "Charles Bing"
    },
    {
        id: "Friends-50",
        category: "Friends",
        difficulty: "Hard",
        question: "What stage name does Chandler's father use?",
        answer: "Helena Handbasket"
    },
    {
        id: "Friends-51",
        category: "Friends",
        difficulty: "Medium",
        question: "What are the names of Monica and Chandler's adopted twins?",
        answer: "Jack and Erica"
    },
    {
        id: "Friends-52",
        category: "Friends",
        difficulty: "Medium",
        question: "What is the name of Ross and Monica's father?",
        answer: "Jack Geller"
    },
    {
        id: "Friends-53",
        category: "Friends",
        difficulty: "Medium",
        question: "What is the name of Ross and Monica's mother?",
        answer: "Judy Geller"
    },
    {
        id: "Friends-54",
        category: "Friends",
        difficulty: "Medium",
        question: "What nickname does Ross give his Thanksgiving leftover sandwich?",
        answer: "The Moist Maker"
    },
    {
        id: "Friends-55",
        category: "Friends",
        difficulty: "Hard",
        question: "What is the name of the coffee shop manager in the earlier seasons who employs Rachel?",
        answer: "Terry"
    },
    {
        id: "Friends-56",
        category: "Friends",
        difficulty: "Medium",
        question: "What is the name of Rachel's youngest sister?",
        answer: "Jill Green"
    },
    {
        id: "Friends-57",
        category: "Friends",
        difficulty: "Medium",
        question: "What is the name of Rachel's younger sister?",
        answer: "Amy Green"
    },
    {
        id: "Friends-58",
        category: "Friends",
        difficulty: "Hard",
        question: "What is the name of Richard Burke's son, whom Monica briefly dates?",
        answer: "Timothy Burke"
    },
    {
        id: "Friends-59",
        category: "Friends",
        difficulty: "Hard",
        question: "Who was the actor that plays Rachel's younger sister (below her)?",
        answer: "Christina Applegate"
    },
    {
        id: "Friends-60",
        category: "Friends",
        difficulty: "Easy",
        question: "What is the name of the woman who gives birth to Ross's son Ben?",
        answer: "Carol Willick"
    },
    {
        id: "Friends-61",
        category: "Friends",
        difficulty: "Easy",
        question: "Who calls Joey as Estelle when she dies?",
        answer: "Phoebe"
    },
    {
        id: "Friends-62",
        category: "Friends",
        difficulty: "Hard",
        question: "Who is the building manager in Monica and Rachel's building?",
        answer: "Mr. Treeger"
    },
    {
        id: "Friends-63",
        category: "Friends",
        difficulty: "Hard",
        question: "What is the name of the woman Ross dates who has a son around Ben's age in Season 4?",
        answer: "Amanda"
    },
    {
        id: "Friends-64",
        category: "Friends",
        difficulty: "Medium",
        question: "What is the name of the man who lives below Monica and Rachel?",
        answer: "Mr. Heckles"
    },
    {
        id: "Friends-65",
        category: "Friends",
        difficulty: "Medium",
        question: "What is the name of the woman Joey dates who is a paleontologist?",
        answer: "Charlie Wheeler"
    },
    {
        id: "Friends-66",
        category: "Friends",
        difficulty: "Hard",
        question: "Who is the woman that Chandler dates, even though he should have fired her?",
        answer: "Nina Bookbinder"
    },
    {
        id: "Friends-67",
        category: "Friends",
        difficulty: "Hard",
        question: "What is the name of the woman who Joey through her leg in the a fire?",
        answer: "Ginger"
    },
    {
        id: "Friends-68",
        category: "Friends",
        difficulty: "Hard",
        question: "What is the name of the woman Chandler and Joey both dated in Season 4?",
        answer: "Kathy"
    },
    {
        id: "Friends-69",
        category: "Friends",
        difficulty: "Hard",
        question: "What is the name of the character who becomes Ross's student and later dates him?",
        answer: "Elizabeth Stevens"
    },
    {
        id: "Friends-70",
        category: "Friends",
        difficulty: "Hard",
        question: "What is the name of the man who dates Phoebe and works as a police officer?",
        answer: "Gary"
    },
    {
        id: "Friends-71",
        category: "Friends",
        difficulty: "Hard",
        question: "Who is the actor that plays Ross and Monica's cousin Cassie?",
        answer: "Denise Richards"
    },
    {
        id: "Friends-72",
        category: "Friends",
        difficulty: "Medium",
        question: "What is the name of the man who proposes to Rachel while she is pregnant?",
        answer: "Joey Tribbiani"
    },
    {
        id: "Friends-73",
        category: "Friends",
        difficulty: "Hard",
        question: "What is the name of the woman who dates Ross even though she is WAY younger than him?",
        answer: "Elizabeth Stevens"
    },
    {
        id: "Friends-74",
        category: "Friends",
        difficulty: "Hard",
        question: "Who is Phoebe's birth father?",
        answer: "Frank Buffay Sr."
    },
    {
        id: "Friends-75",
        category: "Friends",
        difficulty: "Hard",
        question: "Who is the actor that played Phoebe's birth father?",
        answer: "Bob Balaban"
    },
    {
        id: "Friends-76",
        category: "Friends",
        difficulty: "Hard",
        question: "How much older was Ross than Elizabeth Stevens?",
        answer: "12 years older"
    }

];

export default friends;
