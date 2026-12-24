# Questions for the owner

Every "Question for the owner" note on the site, grouped by page, as of December 23, 2026. When you answer one, put the answer in the page, take the note out, and delete it here.

- **Answer now:** you can answer these from what you know about the team and the 2026 robot.
- **Has to wait:** these need the Systemcore, the 2027 rules, new libraries or a student test.

This list is public. Don't write CAN IDs, offsets, tuning numbers, code, names or passwords in it.

## Start with these

They affect safety, or they hold up the most pages.

1. [Swerve](#swerve-offsets-and-drivetrain-check): is the table of quarter turns right for our code?
2. [Swerve](#swerve-offsets-and-drivetrain-check): what should students do if the robot is moving and the keys don't stop it?
3. [New motor controller](#new-motor-controller): are the current limits right for a NEO Vortex, and for a NEO on an arm or a lift?
4. [New motor controller](#new-motor-controller): how do we hold up an arm or a lift while its motor is out?
5. [Laptop](#set-up-your-laptop): where should students send the message with their GitHub username?

## Procedures

### Set up your laptop

Answer now:

- **Install PathPlanner:** is it OK for students on Macs to wait for the 2027 version?
- **Turn on two-factor login:** which authenticator app do we recommend?
- **Get into our code:** where should students send the message with their GitHub username?

### Set up a Systemcore

Answer now:

- **What you need:** what do we power it from on the table?
- **Connect your laptop:** who changes the Wi-Fi password?

Has to wait:

- **What you need:** did our box have the two power cables that other teams describe, and no USB-C cable?
- **Wire the power:** which PDH terminals and which breaker or fuse do we use, and is the cable from the box thick enough? The 2027 manual decides.
- **Wire the power:** do the power numbers from the June 2025 test version still hold for ours?
- **Connect your laptop:** does the dashboard open on one straight out of the box?
- **Update the Systemcore:** does ours say `systemcorebeta`?
- **Update the Systemcore:** what does the message at the end of the update say?
- **Set the team number:** does the Systemcore restart when you change the number?
- **Run it from the Driver Station:** can you enable with no gamepad plugged in? If you need one, make it a fixed step.
- **If it doesn't work:** does the Local Network switch fix deploying over USB-C on our Macs?

### New motor controller

Answer now:

- **What you need:** what do we power a loose controller from? Is it always a 40 A breaker?
- **Pick a CAN ID:** when we replace a controller, do we reuse its ID?
- **Pick a CAN ID:** will `CANIds` say which bus a controller is on? Two buses can use the same ID. Do we want that, or a different ID for every controller?
- **Pick a CAN ID:** what do we make labels with?
- **Take out the old controller:** how do we hold up an arm or a lift while its motor is out?
- **Wire the motor and power:** which connectors do we use on motor wires and power wires?
- **Spin the motor:** is 0.1 right for the first spin? With nothing on the shaft, a NEO 550 could turn at about 1,100 RPM.
- **Set the current limit in code:** is 50 A also right for a NEO Vortex? REV suggests 80 A.
- **Set the current limit in code:** what counts as a light load? What limit do we use for a NEO on an arm or a lift?
- **Set the current limit in code:** is "the part that holds game pieces" right for the magazine?
- **Set the current limit in code:** where in our code is each controller's limit set, and how do we add a new controller?
- **Run it on the robot:** should the software mentor watch the first run?

Has to wait, but you can test these on the 2026 robot or a spare SPARK:

- **Update the firmware:** does the update work while the CAN ID is still 0?
- **Use recovery mode:** what does the app show when a recovery install is done?
- **Put it on the robot:** can the app show a SPARK's settings while our robot code is running?

### Swerve offsets and drivetrain check

Answer now:

- **Safety:** what should students do if the robot is moving on the floor and the keys don't stop it? The page says to stay clear and press the spacebar, which is our guess.
- **Check the SPARK's own offset:** do any of our SPARKs have an offset saved now? Does our code ever set one with `zeroOffset`?
- **Set the old zero rotation to 0:** what are the four called in our code, and are they in radians?
- **Line up the wheel:** how do we hold the tool on? Taping it is our guess.
- **Type the new zero rotation:** when our wheels are at zero, are the bevel gears on the robot's left?
- **Type the new zero rotation:** does our code already add quarter turns somewhere? Are our modules mounted the way REV shows?
- **Check it on blocks:** how far back should the line be? Can our main breaker be reached from behind it?
- **Check it on blocks:** which button resets the heading in our code? Do we have a slow mode for this check?
- **Drive it on the floor:** where do we do this, and how much space do we want? 15 feet in front and 6 feet on the other sides is our guess.

Has to wait, but you can test this on the 2026 robot:

- **Type the new zero rotation:** is the table right? Do the page on a module that hasn't changed, up to the answer from the table. Then compare it with the number in the code. They should be close, or about 6.28 apart.

Has to wait:

- **Check it on blocks:** is it still Blue 1 in our 2027 code?
- **Drive it on the floor:** how do we connect to the 2027 robot without a cable?

## Bench exercises

### Read the onboard gyro

Answer now:

- **When to use this:** which navX do we have?
- **Put everything on one base:** what do we use as the base, and how do we strap the battery to it?
- **Do the still test:** is 3 degrees the limit for each test, or for both added together? Where do we keep the results?
- **Do the turning test:** is 5 whole turns a fair test?

### Run a motor from our code

Answer now:

- **What you need:** which motor and which mount does our bench rig use? The page assumes a NEO 550 on a SPARK MAX.
- **Check that the Systemcore sees the SPARK:** is it OK to install REV's app on our Systemcore?
- **Write the code:** which gamepad and which button do we use? Is 10% power right? One file, or four like the subsystem in Lesson 3?
- **Write the code:** if REVLib is very late, do we want a stopgap that doesn't need it, and by what date would we decide?

Has to wait:

- **Wire the CAN bus:** which cable do we use, and is S0 the port we want?
- **Check that the Systemcore sees the SPARK:** does leaving REV's app there get in the way of our robot code?

### Hold a set speed

Answer now:

- **Add speed control to the code:** which button does which job? What is the top limit for volts? Does the speed control run in the SPARK or in our code?
- **Do a test run:** do students change a number by editing the code and sending it again, or by typing it in AdvantageScope?
- **Save the data:** where should students keep these files? Do we take the rig apart afterward?

Has to wait:

- **Find the feedforward:** what are good first numbers for the bench motor? Someone has to try it.

## Lessons

### Work together in Git

Answer now:

- **When to use this:** in our robot code, who reviews and merges pull requests, and how should we name branches?

Has to wait for two students to try it:

- **Copy the repository to your laptop:** do the buttons work as written, on Windows and on a Mac?
- **Review a pull request:** does the button on GitHub still say "Review changes"?

### Set up base robot code

Answer now:

- **Find the settings a team changes:** does our robot code use these same file and constant names?

Has to wait for a student to try it:

- **Start the simulation:** do the steps in VS Code, the simulation window and AdvantageScope work as written, on Windows and on a Mac?

### Make a new subsystem

Answer now:

- **Make the SPARK version:** does our robot code name its files and methods this way? Does it have the template's `SparkUtil.java`? How should this file use an ID from `CANIds`?

Has to wait for a student to try it:

- **Add the snippet file:** do the steps work as written in the apps, on Windows and on a Mac?

### Find a problem using a log

Answer now:

- **Get a log from a real robot:** does our 2026 robot carry a USB stick, and does its code save logs this way? Who tells students the robot's Wi-Fi name and password? Where should students keep logs, so that the public can't see them?

Has to wait:

- **Record a run:** do the steps up to "Put the code back" work as written, on Windows and on a Mac?
- **Get a log from a real robot:** do Windows and a Mac show the stick's format as described?
- **Get a log from a real robot:** does a Systemcore save a log to a USB stick, and can AdvantageScope download it?

## Other pages

### Learn Java

Has to wait for a student to try it:

- **FRC Java Koans:** do they open and run in WPILib 2027's VS Code? We ran the first 8 with Java 25, outside it.

### Cameras and PhotonVision

Answer now:

- **What this page will cover:** is the list right? Should it also cover using the camera results in robot code?

## What the reviewers found

Two AI reviewers read every page. One checked each fact at its source. The other read as a new student. We fixed most of what they found. An AI review is not a robot test, so every section still says "not yet tested".

### Where they disagreed

- **Read the onboard gyro, "When to use this":** the student reviewer wanted the sentence about the navX and WPILib's library list taken out, because it is extra reading. The fact reviewer wanted it kept, because it is what the source shows. We kept it, with its date. Do you want it?

### What we left alone, and why

- **Swerve, a second check of the encoder's direction:** the fact reviewer wanted students to read the encoder twice, with the wheel turned a little in between, to see if it counts backward. A new module uses the same code as the old one, the page already checks that the encoder moves, and a wheel that counts backward shows up in the check on blocks.
- **Swerve, a check of every stick and button number:** the fact reviewer wanted students to compare the gamepad's numbers with our code before they enable. We don't have those numbers on a public page. The first run is on blocks with a small push of one stick.
- **Swerve, the name of the file with the zero rotations:** AdvantageKit's template keeps them in `DriveConstants.java`. Our 2026 code has them in `Constants.java`, so the page says that.
- **Swerve, the repeated "this waits" lines:** the student reviewer found them long. Students jump straight to a section from a link, so each one says it.
- **Home page, the CAD site button:** the student reviewer found it distracting. The two sites are partners, so we kept it, but made the laptop page the main button.
- **Make a new subsystem, checking the current limit on real hardware:** the lesson only runs in simulation. The motor controller page checks it.
- **Things nobody can fill in yet:** the code for the motor exercises, the exact PDH terminals for the Systemcore, the base for the gyro test, the button that resets the heading, and how to reach the 2027 robot without a cable. Each has a question above.
