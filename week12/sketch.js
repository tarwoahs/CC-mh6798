/*
    Michelle Huang
    Creative Coding Week 12
    Miffy's Market
*/

let classifier; 
let video;

let imageModelURL = "https://teachablemachine.withgoogle.com/models/2M7L8YQb2/";

let currentLabel = "loading model..."; 
let currentType = "nothing";
let modelReady = false; 

let scans = []; // stores each scan and whether the ai was right
let shelfItems = []; // miffy items placed on the shelf
let miscItems = []; // items placed in the basket
let correctCount = 0; // ai correct
let maxScans = 9;
// cam pos size
let cameraX = 395; 
let cameraY = 120;
let cameraW = 615;
let cameraH = 355;

let correctButton = { x: 495, y: 585, w: 200, h: 55 };
let wrongButton = { x: 715, y: 585, w: 200, h: 55 };

async function setup() {
    createCanvas(1050, 700);
    textFont("Comic Sans MS");

    video = createCapture(VIDEO,  { flipped: true });
    video.hide();

    try {
        classifier = await ml5.imageClassifier(imageModelURL + "model.json");
        modelReady = true;
        currentLabel = "show an item to scan";

        classifier.classifyStart(video, gotResult); // keep checking predictions
    } catch (error) {
        currentLabel = "model did not load";
        console.log(error);
    }
}

function draw() {
    background(248, 246, 240); // off-white warm color

    drawTitle();
    drawScanCount();
    drawShelf();
    drawMiscBasket();
    drawWebcam();
    drawStatus();
    drawButtons();
}

function drawTitle() {
    fill(35);
    noStroke();
    textAlign(CENTER, CENTER);
    textSize(36); 
    text("Miffy's Market", width / 2, 50);
}

function drawScanCount() {
    fill(220, 239, 248); // pastel blue counter
    stroke(55); // counter outline
    strokeWeight(3);
    rect(45, 110, 270, 62, 12);

    fill(35); // text counter color
    noStroke();
    textAlign(CENTER, CENTER)
    textSize(25); 
    text("Scans: " + scans.length + "/" + maxScans, 180, 141);
}

function drawShelf() {
    
    let shelfX = 42;
    let shelfY = 215;
    let shelfW = 313;
    let shelfH = 315;

    let paddingX = 13; //shelf sides and the spaces space
    let gapX = 11; // space row
    let cellW = (shelfW - paddingX * 2 - gapX * 2) / 3;

    let rowH = shelfH / 3; // row height same
    let paddingY = 12;
    let cellH = rowH - paddingY * 2;

    stroke(55); 
    strokeWeight(7);

    line(shelfX, shelfY, shelfX + shelfW, shelfY); // top shelf line
    line(shelfX, shelfY + rowH, shelfX + shelfW, shelfY + rowH); // 2
    line(shelfX, shelfY + rowH * 2, shelfX + shelfW, shelfY + rowH * 2); // 3
    line(shelfX, shelfY + shelfH, shelfX + shelfW, shelfY + shelfH); // 4

    line(shelfX, shelfY, shelfX, shelfY + shelfH); // left shelf support
    line(shelfX + shelfW, shelfY, shelfX + shelfW, shelfY + shelfH); // right side

    for (let i = 0; i < 9; i++) { // repeat nine shelf spaces
        let col = i % 3;
        let row = floor(i / 3);
        // horizontal and vertical position of each space
        let x = shelfX + paddingX + col * (cellW + gapX); 
        let y = shelfY + row * rowH + paddingY;

        fill(220, 239, 248); // pastel blue
        stroke(65); 
        strokeWeight(2);
        rect(x, y, cellW, cellH, 5);

        if (shelfItems[i]) { //check for miffy
            drawMiffy(x + cellW / 2, y + cellH / 2, 42);
        }
    }
}

function drawMiffy(x, y, size) {
    push();
    translate(x, y);

// draw miffy
    fill(255);
    stroke(45);
    strokeWeight(2); 
    ellipse(-size * 0.22, -size * 0.38, size * 0.22, size * 0.62); // left
    ellipse(size * 0.22, -size * 0.38, size * 0.22, size * 0.62); // right
    ellipse(0, 0, size * 0.82, size * 0.68); // head

// eyes
    fill(35);
    noStroke(); // remove the eye outlines
    ellipse(-size * 0.18, -size * 0.04, 3, 3); // left 
    ellipse(size * 0.18, -size * 0.04, 3, 3); //right

    stroke(35); // set the mouth color
    strokeWeight(2);
    line(-4, 3, 4, 10); 
    line(4, 3, -4, 10);

    pop();
}

function drawMiscBasket() {
    fill(255, 239, 184); // pastel yellow basket
    stroke(55);
    strokeWeight(3);

    // basket shape
    quad(90, 560, 310, 560, 290, 635, 110, 635);
    line(90, 560, 310, 560);

    fill(35); 
    noStroke();
    textAlign(CENTER, CENTER);
    textSize(24);
    text("Misc.", 200, 585);

    for (let i = 0; i < min(miscItems.length, maxScans); i++) { // draw up to nine items
        let col = i % 5; // five items in each row max
        let row = floor(i / 5); // following row

        //position
        let x = 122 + col * 36;
        let y = 606 + row * 15;
        fill(215, 165, 105);

        if (i % 3 === 0) { // square
            rect(x, y, 12, 10, 2); // rectangle round
        } else if (i % 3 === 1) { // circle
            ellipse(x + 6, y + 5, 12, 10); // oval
        } else { // triangle others
            triangle(x, y + 10, x + 6, y, x + 12, y + 10); 
        }
    }
}

function drawWebcam() {
    fill(255); 
    stroke(55);
    strokeWeight(7);
    rect(cameraX, cameraY, cameraW, cameraH, 12); // frame

    noStroke();
    fill(220, 239, 248);//pastel blue
    rect(cameraX + 4, cameraY + 4, cameraW - 8, 44, 10);
    rect(cameraX + 4, cameraY + 30, cameraW - 8, 18);

    fill(35); // title
    textAlign(CENTER, CENTER);
    textSize(27); 
    text("Webcam", cameraX + cameraW / 2, cameraY + 24);

    let boxX = cameraX + 14;
    let boxY = cameraY + 52;
    let boxW = cameraW - 28;
    let boxH = cameraH - 64;
    // draw the webcam box
    let sourceW = video.elt.videoWidth;
    let sourceH = video.elt.videoHeight;
    // check webcam start
    if (sourceW > 0 && sourceH > 0) {
        let scaleToFit = min(boxW / sourceW, boxH / sourceH);
        let displayW = sourceW * scaleToFit; 
        let displayH = sourceH * scaleToFit;
        let displayX = boxX + (boxW - displayW) / 2; 
        let displayY = boxY + (boxH - displayH) / 2;

        image(video, displayX, displayY, displayW, displayH);// webcam

        noFill();
        stroke(55); 
        strokeWeight(5); 
        rect(displayX, displayY, displayW, displayH);

    } else { 
        // show a message while waiting for the webcam
        fill(100); 
        noStroke(); 
        textSize(18); 
        text("waiting for webcam...", cameraX + cameraW / 2, cameraY + 200); // show the message
    }
}

function drawStatus() {
    let statusText = currentLabel;
    let statusColor = color(230);
    // check the current type, update the status text / color accordingly
    if (currentType === "miffy") { 
        statusText = "Miffy detected!"; 
        statusColor = color(220, 239, 248); // make box pastel blue
    } else if (currentType === "misc") { // check the model sees another object
        statusText = "Not Miffy"; // show the other object message
    } else if (currentType === "nothing" && modelReady) {
        statusText = "Show an item to scan";
    }

    // check scanned the max number of items
    if (scans.length >= maxScans) { 
        statusText = "Done! " + correctCount + " out of 9 were correct";
        statusColor = color(255, 239, 184); //box pastel yellow
    }

    // status box
    fill(statusColor); 
    stroke(55); 
    strokeWeight(3); 
    rect(445, 490, 515, 50, 10);

    fill(35); // text
    noStroke();
    textAlign(CENTER, CENTER); 
    textSize(22); 
    text(statusText, 702, 515);
}

// draw the correct and wrong buttons
function drawButtons() {
    fill(35);
    noStroke();
    textAlign(CENTER, CENTER); 
    textSize(17); 
    text("Press Correct if the AI is right. Press Wrong if it's wrong.", 702, 558);

    drawButton(correctButton, "Correct", color(255, 239, 184)); // yellow correct button
    drawButton(wrongButton, "Wrong", color(220, 239, 248)); // blue wrong button
}

function drawButton(button, label, buttonColor) {
    fill(buttonColor);
    stroke(55);
    strokeWeight(3);
    rect(button.x, button.y, button.w, button.h, 10);

    fill(35);
    noStroke();
    textAlign(CENTER, CENTER);
    textSize(23);
    text(label, button.x + button.w / 2, button.y + button.h / 2); // button label
}

function gotResult(results) {
    if (!results || results.length === 0) {
        return; // stop if the model did not return prediction
    }

    // results[0] top prediction from model
    currentLabel = results[0].label.toLowerCase();

    // check not miffy first
    if (currentLabel.includes("not miffy") || currentLabel.includes("misc")) {
        currentType = "misc";
    } else if (currentLabel.includes("miffy")) {
        currentType = "miffy";
    } else {
        currentType = "nothing";
    }
}

function mousePressed() {
    if (insideButton(correctButton)) {
        recordScan(true); 
    } else if (insideButton(wrongButton)) {
        recordScan(false); 
    }
}

function insideButton(button) {
    return mouseX > button.x &&
        mouseX < button.x + button.w &&
        mouseY > button.y &&
        mouseY < button.y + button.h;
}

function recordScan(aiWasRight) {
    // stop if the model isnt ready 
    // stop the view is empty / all scans are done
    if (!modelReady || 
        currentType === "nothing" || scans.length >= maxScans) {
        return;
    }
    scans.push({
        label: currentType,
        correct: aiWasRight
    });

    if (aiWasRight) {
        correctCount++;
    }
    // put the item where the model put it as
    if (currentType === "miffy") {
        shelfItems.push("miffy");
    } else {
        miscItems.push("item");
    }
}