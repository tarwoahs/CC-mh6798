/*
    Michelle Huang
    Creative Coding Final Project Beta
    Gestural Control i love apples and pizza
*/

let video;
let faceMesh;
let faces = [];
let foods = [];

let score = 0;
let lives = 3;
let pizzaCount = 0; // keeps track of how many pizzas eaten
let timeLeft = 30;
let gameState = "start"; // keeps track of the curr game screen
let startTime = 0;
let lastFoodTime = 0;

let gravity = 0.28; // pulls food back down

async function setup() {
    let canvas = createCanvas(800, 600);

    // places canvas inside game div in html
    canvas.parent("game");

    textFont("Comic Sans MS");
    frameRate(60);
    video = createCapture(VIDEO);
    video.size(800, 600);
    video.hide();

    faceMesh = await ml5.faceMesh({ maxFaces: 1 });
    console.log("FaceMesh loaded!");

    faceMesh.detectStart(video, gotFaces);
}

function draw() {
    background(240);

    // webcam mirrored for more natural interaction
    push();
    translate(width, 0);
    scale(-1, 1);
    image(video, 0, 0, width, height);
    pop();

    let mouthOpen = false;
    let mouthX = 0;
    let mouthY = 0;

    // track the mouth if a face is detected
    if (faces.length > 0) {
        let face = faces[0];

        // top and bottom inner lip points
        let topLip = face.keypoints[13];
        let bottomLip = face.keypoints[14];

        // left and right mouth corners
        let leftCorner = face.keypoints[61];
        let rightCorner = face.keypoints[291];

        // find the middle of the mouth
        // width - x bc webcam is mirrored
        mouthX = width - (topLip.x + bottomLip.x) / 2;
        mouthY = (topLip.y + bottomLip.y) / 2;

        // measure the opening between the lips
        let mouthDistance = dist(
            topLip.x, topLip.y,
            bottomLip.x, bottomLip.y
        );

        // measuring the width between mouth corners
        let mouthWidth = dist(
            leftCorner.x, leftCorner.y,
            rightCorner.x, rightCorner.y
        );

        // compares mouth opening to mouth width
        if (mouthDistance > mouthWidth * 0.18) {
            mouthOpen = true;
        }

        // only show the mouth mesh during gameplay
        if (gameState === "playing") {
            let lips = face.lips.keypoints;

            noStroke();

            // green when mouth is open, cyan when closed
            if (mouthOpen) {
                fill(0, 255, 100);
            } else {
                fill(0, 255, 255);
            }

            for (let i = 0; i < lips.length; i++) {
                let point = lips[i];
                circle(width - point.x, point.y, 4);
            }
        }
    }

    // diff screens depending on the curr state of the game
    if (gameState === "start") {
        drawStartScreen();

    } else if (gameState === "playing") {
        playGame(mouthOpen, mouthX, mouthY);
        drawGameInfo();

        // check if the game ended during gameplay
        if (gameState === "over") {
            drawGameOver();
        }

    } else if (gameState === "over") {
        drawGameInfo();
        drawGameOver();
    }
}

function startGame() {
    // reset everything before starting a new game
    score = 0;
    lives = 3;
    pizzaCount = 0;
    timeLeft = 30;
    foods = [];

    startTime = millis();
    lastFoodTime = millis();
    gameState = "playing";
    addFood();
}

function playGame(mouthOpen, mouthX, mouthY) {

    // countdown from 30 seconds
    let elapsedTime = (millis() - startTime) / 1000;

    // max keeps the timer from going below 0
    timeLeft = max(0, 30 - floor(elapsedTime));

    // game ends when there is no time left
    if (timeLeft === 0) {
        gameState = "over";
        return;
    }
    let foodSpeed = 1;
    let foodDelay = 1300;

    // food moves faster and appears more often over time
    // difficulty increases every 10 seconds
    if (elapsedTime < 10) {
        foodSpeed = 1;
        foodDelay = 1300;

    } else if (elapsedTime < 20) {
        foodSpeed = 1.2;
        foodDelay = 900;

    } else {
        foodSpeed = 1.4;
        foodDelay = 600;
    }

    // add new food after a certain amount of time
    if (millis() - lastFoodTime > foodDelay) {
        addFood();
        lastFoodTime = millis();
    }

    // loop backwards so food can be removed from array
    for (let i = foods.length - 1; i >= 0; i--) {
        let food = foods[i];

        // vx = horizontal velocity
        // vy = vertical velocity
        food.x += food.vx * foodSpeed;
        food.y += food.vy * foodSpeed;

        // gravity increases vy until food starts falling down
        food.vy += gravity * foodSpeed;

        drawFood(food);

        // catch food if it reaches an open mouth
        if (mouthOpen &&
            abs(food.x - mouthX) < 30 &&
            abs(food.y - mouthY) < 25) {

            // apple +1 point
            if (food.type === 0) {
                score += 1;

            // pizzuh +5 points
            } else if (food.type === 1) {
                score += 5;
                pizzaCount++;

            // strawberry +2 points
            } else if (food.type === 2) {
                score += 2;

            // orange +3 points
            } else if (food.type === 3) {
                score += 3;
            // bomb removes a life instead of giving points
            } else if (food.type === 4) {
                lives--;
            }

            // remove food once eaten
            foods.splice(i, 1);

            // game ends if all lives are lost
            if (lives <= 0) {
                gameState = "over";
                return;
            }
        // remove food that falls off the screen
        // vy > 0 checks if food is falling down
        } else if (food.y > height + 50 && food.vy > 0) {
            foods.splice(i, 1);
        }
    }

    // msg when player moves out of webcam
    if (faces.length === 0) {
        push();

        fill(255);
        noStroke();
        rect(250, 490, 300, 50);

        fill(0);
        textAlign(CENTER, CENTER);
        textSize(20);
        text("No face detected!", width / 2, 515);

        pop();
    }
}

// add random food from the bottom of the screen
function addFood() {
    let food = {
        x: random(150, width - 150),
        y: height + 30,

        // neg or pos vx moves food left or right
        vx: random(-1.5, 1.5),
        // neg vy makes food move upwards first
        // fruit ninja movement
        vy: random(-18, -14),

        // random num from 0 - 4 determines the type of food
        type: floor(random(5))
    };

    foods.push(food);
}

// temp placeholder
// eventually want to replace these with pixel art
function drawFood(food) {
    noStroke();

    if (food.type === 0) {

        // apple from og assignment
        fill(230, 50, 60);
        circle(food.x, food.y, 34);

        // stem of apple
        fill(50, 150, 60);
        rect(food.x, food.y - 23, 5, 10);

    } else if (food.type === 1) {
        // pizzuh from og assignment
        fill(255, 210, 80);
        triangle(
            food.x, food.y + 20,
            food.x - 21, food.y - 17,
            food.x + 21, food.y - 17
        );

        // pepperoni
        fill(230, 60, 60);
        circle(food.x - 8, food.y - 6, 8);
        circle(food.x + 7, food.y + 2, 8);

    } else if (food.type === 2) {
        // strawberry placeholder
        fill(255, 60, 80);
        circle(food.x, food.y, 30);

    } else if (food.type === 3) {
        // orange placeholder
        fill(255, 150, 30);
        circle(food.x, food.y, 34);

    } else if (food.type === 4) {
        // black diamond as bomb placeholder
        fill(30);
        quad(
            food.x, food.y - 20,
            food.x + 20, food.y,
            food.x, food.y + 20,
            food.x - 20, food.y
        );
    }
}

function drawGameInfo() {
    push();
    // white bg for score, timer and lives
    fill(255);
    noStroke();
    rect(12, 12, width - 24, 55);
    fill(0);
    textSize(20);

    // score on the left
    textAlign(LEFT, CENTER);
    text("Score: " + score, 25, 40);

    // timer in the middle
    textAlign(CENTER, CENTER);
    text("Time: " + timeLeft, width / 2, 40);

    // lives on the right
    textAlign(RIGHT, CENTER);
    text("Lives: " + lives, width - 25, 40);

    // pizza goal at the bottom
    fill(255);
    rect(275, 540, 250, 45);

    fill(0);
    textAlign(CENTER, CENTER);
    textSize(18);

    // goal is to eat at least 5 pizzas
    if (pizzaCount >= 5) {
        text("Pizza goal completed!", width / 2, 562);
    } else {
        text("Pizza goal: " + pizzaCount + " / 5", width / 2, 562);
    }

    pop();
}

function drawStartScreen() {

    push();
    // dark overlay on webcam
    fill(0, 100);
    noStroke();
    rect(0, 0, width, height);

    // white menu
    fill(255);
    rect(150, 130, 500, 340);

    fill(0);
    textAlign(CENTER, CENTER);

    // title and instructions
    textSize(30);
    text("I Love Apples and Pizza!", width / 2, 170);

    textSize(18);
    text("Open your mouth to catch food!", width / 2, 220);
    text("Avoid the black diamonds!", width / 2, 250);
    text("Try to eat at least 5 pizzas!", width / 2, 280);

    textSize(16);
    text("30 seconds and 3 lives", width / 2, 310);

    // start button
    fill(230, 60, 60);
    rect(300, 350, 200, 50);

    fill(255);
    textSize(22);
    text("START GAME", width / 2, 375);

    fill(0);
    textSize(15);

    // lets player know if face has been detected
    if (faces.length > 0) {
        text("Face detected!", width / 2, 435);
    } else {
        text("Show your face to begin!", width / 2, 435);
    }
    pop();
}

function drawGameOver() {
    push();

    // dark overlay when game ends
    fill(0, 100);
    noStroke();
    rect(0, 0, width, height);

    fill(255);
    rect(200, 150, 400, 300);

    fill(0);
    textAlign(CENTER, CENTER);

    textSize(30);
    text("Game Over!", width / 2, 190);

    // display final score and # of pizzas eaten
    textSize(22);
    text("Final Score: " + score, width / 2, 240);

    textSize(18);
    text("Pizzas eaten: " + pizzaCount, width / 2, 275);

    // diff msg depending on how the game ended
    if (lives === 0) {
        text("Too many bombs!", width / 2, 315);
    } else {
        text("Yummy isn't it?", width / 2, 315);
    }
    // play again button
    fill(230, 60, 60);
    rect(300, 350, 200, 50);

    fill(255);
    textSize(20);
    text("PLAY AGAIN", width / 2, 375);

    fill(0);
    textSize(15);
    text("Or press R to restart", width / 2, 425);

    pop();
}

function mousePressed() {
    // start and play again buttons are in the same pos
    // only works on start or game over screen
    // check if face detected and mouse is within button
    if ((gameState === "start" || gameState === "over") &&
        faces.length > 0 &&
        mouseX > 300 && mouseX < 500 &&
        mouseY > 350 && mouseY < 400) {

        startGame();
    }
}

function gotFaces(results) {
    faces = results;
}

function keyPressed() {
    if (key === "r" || key === "R") {
        if (faces.length > 0) {
            startGame();
        } else {
            gameState = "start";
        }
    }
}