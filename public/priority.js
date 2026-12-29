// Skill level priority, in the order of the icons: EX, then Actives, then Passives.
// Use 'SS+', 'SS', 'S+', 'S', 'A', 'B', 'C', or '' for no badge. Copy a line to add a character (id is in the page address).
// First ratings from https://gamerch.com/muvluv-girls-garden/1003147
const PRIO = {
  100301: ["A", "S", "A", "S", "B"], // Meru Momozono (Sirius Sugar's Ace)
  101301: ["A", "S", "A", "A", "S"], // Nanairo Narutaki (Versatile Leader)
  102301: ["A", "A", "S", "S", "S"], // Chiyuru Tsukigase (Erudite Maze Explorer)
  103301: ["B", "A", "S", "B", "S"], // Rami Kuchiba (Indomitable Competitor)
  108301: ["A", "B", "B", "S", "SS"], // Kurara Kira (Fair-and-Square Miss Tsundere)
  110301: ["SS", "S", "S", "B", "SS"], // Julia Barnes (Hedonistic Wild Card)
  111301: ["A", "A", "A", "S", "A"], // Liu Cuilan (Architect of Chaos)
  112301: ["S", "SS", "A", "S", "SS"], // Saya Shiun (Lady of Secret Longing)
  117301: ["B", "B", "B", "SS+", "S+"], // Evi Leenhardt (Energy-Saving Genius Hacker)
  119301: ["S", "S", "B", "S", "A"], // Layla Jenkins (Go-Getter Entrepreneur)
  121301: ["S", "SS", "B", "A", "B"], // Dorothea Kirkland (Noble Grace)
  128301: ["", "A", "", "S", ""], // Noelle Arouet (Sports Festival Wild Child)
  139301: ["A", "A", "S", "A", "A"], // Luna Mellow (Nerdy Hungry Girl)
  110302: ["A", "A", "S", "S", "SS"], // Julia Barnes (Rascal in a Loose Yukata)
  140301: ["A", "S", "S", "SS", "B"], // Lydia Eldridge (Guileless Genius)
  121302: ["A", "S", "S", "S", "A"], // Dorothea Kirkland (Guide to a New Era)
  154301: ["A", "S", "S", "S", "A"], // Kotoha (Rebel Against the World)
  128101: ["C", "C"], // Noelle Arouet (Uncontrollable Destroyer)
  127101: ["C", "C"], // Shinka Himukai (Stoic Hard Worker)
  126101: ["C", "C"], // Laura Kuromori (Pre-Class A's Big Sister)
  125101: ["C", "C"], // Julie Stacy (Full-Throttle Tomboy)
  124201: ["A", "C", "A"], // Kate Fournier (Timid Maid)
  123201: ["C", "A", "B"], // Harriet Mills (Sharp-Tongued Maid)
  122201: ["B", "B", "C"], // Miriam Hayward (Mischievous Maid)
  120301: ["S", "S", "A", "C", "B"], // Rosie Hughes (Fantasy Sculptor)
  118301: ["B", "B", "B", "C", "B"], // Sienna Clark (Diva Who Left the Stage)
  116301: ["S", "S", "B", "A", "S"], // Flute Melville (Gyaru Influencer)
  115301: ["SS", "S", "S", "SS", "A"], // Hiiro Sakakino (Scarlet Lone Wolf)
  114301: ["S", "SS", "SS", "A", "A"], // Anis Bennett (Love-Seeking Troublemaker)
  113301: ["A", "A", "SS", "SS", "A"], // Fee Drese (Empty Actress)
  109301: ["B", "A", "B", "A", "A"], // Maia Yunagi (Gentle, Earnest Slacker)
  107301: ["B", "B", "A", "B", "B"], // Senka Himekawa (Self-Proclaimed Scheming Mastermind)
  106301: ["A", "A", "A", "A", "B"], // Uruu Namise (Timid Praise-Seeker)
  105301: ["A", "A", "B", "A", "A"], // Aoi Ikoma (Stern Guardian of Discipline)
};

// shown under the skill icons on every character page
const PRIO_ALL = 'These Skill Values are decided based on SSR value.\nSome Skills will move to a higher tier when the LR upgrade is on the table.\nPress Ctrl+F5 if a skill tier is missing.\nCurrently added 24 characters, from Noelle (R) to Aoi (SSR Cute).';

// extra note for one character
const PRIO_NOTE = {
  118301: 'Sienna at SSR is very copium since she consumes 2 AP for her Active Skill 1.',
  113301: 'If Fee gets +1 PP, her Passive Skill 3 is S+.',
  111301: 'If the enemy outspeeds your team and hits the one in front of Liu, Liu can’t cast Passive Skill 3 unless she is LR.',
};
