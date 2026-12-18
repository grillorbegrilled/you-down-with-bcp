function displayEventDetails() {
    const now = new Date();
     
    const week = getWeek(now);
    const feast = getLiturgicalDate(now);
    const liturgicalDay = synthDate(week, feast, now.getDay());

    const euchMarg = getEuchMargin(now, liturgicalDay);
    if (euchMarg) document.getElementById("euchMarg").src = euchMarg;
    else document.getElementById("euchMarg").style.display = "none";

    getProper2(liturgicalDay).then(details => {
    document.getElementById('nameOfTheDay').textContent = `${getDayName(liturgicalDay)}`;
    const collect = synthCollects(details.c, week);
    if (collect.includes("</p><p>")) for (let e of document.getElementsByName('c_h')) e.textContent = 'The Collects';
    for (let e of document.getElementsByName('c')) e.innerHTML = collect;
    for (let e of document.getElementsByName('e_cit')) e.textContent = `${details.e.cit}`;
    for (let e of document.getElementsByName('e_txt')) e.textContent = details.e.txt;
    for (let e of document.getElementsByName('g_cit')) e.textContent = `${details.g.cit}`;
    for (let e of document.getElementsByName('g_txt')) e.textContent = details.g.txt;
}).catch(error => {
    for (let e of document.getElementsByName('e_txt')) e.innerHTML = makeP(error.message);
});

    if (isFast(now)) document.getElementById('fastDayLabel').textContent = "FAST.";

    for (let e of document.getElementsByName('bookmark')) e.src = "images/bookmarks/" + getBookmarkColor(liturgicalDay, now.getMonth(), now.getDate()) + ".gif";

    const element = document.getElementById('top-image');
element.style.backgroundImage = `url("${getTopImage(liturgicalDay, now.getMonth(), now.getDate())}")`;
element.style.backgroundRepeat = 'no-repeat';
element.style.backgroundPosition = 'top center';
    let hymns = "";
    getHymns2(liturgicalDay).then(x => {
        hymns = x;
    
        if (hymns) {
            if (hymns.multiple) document.getElementById('hymn-title').textContent = "Hymns";
            document.getElementById('hymn').innerHTML = hymns.hymns;
        }
    });
    document.getElementById('preface').innerHTML = getPreface(liturgicalDay, now.getMonth(), now.getDate(), now.getDay());

    if (!feast && now.getDay() > 0 
        || ["Easter", "EaMon", "EaTue"].includes(week) //always during Easter week
        || feast === "AllSaints" && now.getDay() > 0 && now.getDate() > 1 //no gloria or creed during all saints octave
        || feast === "AllSouls"
       ) {
        document.getElementById('gloria').style.display = "none";
        //document.getElementById('massCreed').style.display = "none";
    }
    else if (['LXX', 'LX', 'L', 'AW', 'L1', 'L2', 'L3', 'L4', 'L5', 'Palm', 'HW-Mon', 'HW-Tue', 'HW-Wed', 'HW-Thu', 'GF', 'EE'].includes(week))
        document.getElementById('gloria').innerHTML = makeDropCap(`O SAVING Victim, open wide<br>
the gate of heav’n to man below;<br>
our foes press on from every side;<br>
thine aid supply; thy strength bestow.`) +
makeP(`All praise and thanks to thee ascend<br>
for evermore, blest One in Three;<br>
O grant us life that shall not end<br>
in our true native land with thee.`);

    getOffice(now, week, feast);

    getLesson(liturgicalDay).then(lessonContent => {
        document.getElementById('readings').innerHTML = lessonContent;
    });

    //additional devotions
    document.getElementById('addlPrayers').innerHTML = getAddlPrayers(liturgicalDay);
}

async function getProper2(liturgicalDay) {
    const adventEpi = new Set([
      "A1", "A2", "A3", "A4",
      "Xmas", "X1", "Stephen", "JohnEvangelist", "Innocents", "Circ", "Epiphany",
      "E1", "E2", "E3", "E4", "E5", "E6"
    ]);

    const lxxWhitsun = new Set([
      "LXX", "LX", "L", "AW",
      "L1", "L2", "L3", "L4", "L5",
      "Palm", "GF", "EE",
      "HW-Mon", "HW-Tue", "HW-Wed", "HW-Thu",
      "Easter", "EasterMon", "EasterTue",
      "Ea1", "Ea2", "Ea3", "Ea4", "Ea5",
      "Ascension", "Asc1",
      "Whitsun", "Whitmon", "WhitTue"
    ]);

    const trinity = new Set([
      "SNBA", "Trinity",
      "T1", "T2", "T3", "T4", "T5", "T6", "T7", "T8", "T9", "T10",
      "T11", "T12", "T13", "T14", "T15", "T16", "T17", "T18", "T19", "T20",
      "T21", "T22", "T23", "T24", "T25", "T26"
    ]);

    const custom = new Set(["Patrick", "Joseph", "SuperWesleyBros", "ElizabethII", "WeddingAnniversary", "MaryMagdalene", "Transfiguration", "Hugh"]);

    if (adventEpi.has(liturgicalDay)) return getProperFromFile(liturgicalDay, "./ceg/advent-epi.json");
    else if (lxxWhitsun.has(liturgicalDay)) return getProperFromFile(liturgicalDay, "./ceg/lxx-whitsun.json");
    else if (trinity.has(liturgicalDay)) return getProperFromFile(liturgicalDay, "./ceg/trinity.json");
    else if (liturgicalDay === "IndependenceDay" || liturgicalDay === "ThanksgivingDay") return getProperFromFile(liturgicalDay, "./ceg/nationaldays-us.json");
    else if (custom.has(liturgicalDay)) return getProperFromFile(liturgicalDay, "./ceg/custom-festivals.json");
    else return getProperFromFile(liturgicalDay, "./ceg/1928festivals.json");
}

async function getProperFromFile(liturgicalDay, filePath) {
        const response = await fetch(filePath);
        if (!response.ok) {
            throw new Error("Network response was not ok");
        }
        const data = await response.json();
        return data[liturgicalDay]; // Return the actual value for the liturgicalDay or an empty string if not found
}

function synthCollects(cotd, week) {
    //TODO commemoration
    //TODO eves/vigils (4:00 PM or later)
    
    const seasonal = getSeasonalCollect(week);

    var result = cotd;

    if (seasonal && cotd !== seasonal)
        result += ("<br>&nbsp;<br>" + seasonal);
    
    return result;
}

function getSeasonalCollect(week) {
    switch (week) {
        case "A1":
        case "A2":
        case "A3":
        case "A4":
            return "Almighty God, give us grace that we may cast away the works of darkness, and put upon us the armour of light, now in the time of this mortal life in which thy Son Jesus Christ came to visit us in great humility; that in the last day, when he shall come again in his glorious majesty to judge both the quick and the dead, we may rise to the life immortal; through him who liveth and reigneth with thee and the Holy Ghost, one God, now and for ever. Amen.";
            break;
        case "Xmas":
        case "Stephen":
        case "JohnEvangelist":
        case "Innocents":
        case "X1":
            return "Almighty God, who hast given us thy only-begotten Son to take our nature upon him, and as at this time to be born of a pure Virgin; Grant that we being regenerate, and made thy children by adoption and grace, may daily be renewed by thy Holy Spirit; through the same our Lord Jesus Christ, who liveth and reigneth with thee and the same Spirit, ever one God, world without end. Amen.";
            break;
        case "AW":
        case "L1":
        case "L2":
        case "L3":
        case "L4":
        case "L5":
        case "L6":
            return "Almighty and everlasting God, who hatest nothing that thou hast made and dost forgive the sins of all them that are penitent; Create and make in us new and contrite hearts, that we, worthily lamenting our sins, and acknowledging our wretchedness, may obtain of thee, the God of all mercy, perfect remission and forgiveness; through Jesus Christ our Lord. Amen.";
            break;
        case "HW-Mon":
        case "HW-Tue":
        case "HW-Wed":
        case "HW-Thu":
            return "Almighty and everlasting God, who, of thy tender love towards mankind, hast sent thy Son, our Savior Jesus Christ, to take upon him our flesh, and to suffer death upon the cross, that all mankind should follow the example of his great humility; Mercifully grant, that we may both follow the example of his patience, and also be made partakers of his resurrection; through the same Jesus Christ our Lord. Amen.";
            break;
        case "Easter":
        case "EasterMon":
        case "EasterTue":
            return "Almighty God, who through thine only-begotten Son Jesus Christ hast overcome death, and opened unto us the gate of everlasting life; We humbly beseech thee that, as by thy special grace preventing us thou dost put into our minds good desires, so by thy continual help we may bring the same to good effect; through the same Jesus Christ our Lord, who liveth and reigneth with thee and the Holy Ghost ever, one God, world without end. Amen.";
            break;
        case "Ascension":
        case "Asc1":
            return "Grant, we beseech thee, Almighty God, that like as we do believe thy only-begotten Son our Lord Jesus Christ to have ascended into the heavens; so we may also in heart and mind thither ascend, and with him continually dwell, who liveth and reigneth with thee and the Holy Ghost, one God, world without end. Amen.";
            break;
        case "Whitsun":
        case "Whitmon":
        case "WhitTue":
            return "O God, who as at this time didst teach the hearts of thy faithful people, by sending to them the light of thy Holy Spirit; Grant us by the same Spirit to have a right judgment in all things, and evermore to rejoice in his holy comfort; through the merits of Christ Jesus our Saviour, who liveth and reigneth with thee, in the unity of the same Spirit, one God, world without end. Amen.";
            break;
        default:
            return "";
            break;
    }
}

//Commemoration collects

function makeP(text){
    if (text == "" || !text) return "";
    
    return "<p>" + text + "</p>";
}

const makeDropCap = text => `<p class="dropcap">${text}</p>`;











