# Questions for the owner

Every "Question for the owner" note on the site, grouped by page, as of December 26, 2026. When you answer one, put the answer in the page, take the note out, and delete it here.

- **Answer now:** you can answer these from what you know about the team and the 2026 robot.
- **Has to wait:** these need the Systemcore, the 2027 rules, new libraries or a student test.

This list is public. Don't write CAN IDs, offsets, tuning numbers, code, names or passwords in it.

## Procedures

### Set up a Systemcore

Has to wait:

- **What you need:** did our box have the two power cables that other teams describe, and no USB-C cable?
- **Wire the power:** which PDH terminals and which breaker or fuse do we use, and is the cable from the box thick enough? The 2027 manual decides.
- **Wire the power:** do the power numbers from the June 2025 test version still hold for ours?
- **Connect your laptop:** does the dashboard open on one straight out of the box?
- **Update the Systemcore:** does ours say `systemcorebeta`?
- **Update the Systemcore:** what does the message at the end of the update say?
- **Change the Wi-Fi password:** how can you tell that the new password worked?
- **Set the team number:** does the Systemcore restart when you change the number?
- **Run it from the Driver Station:** can you enable with no gamepad plugged in? If you need one, make it a fixed step.
- **If it doesn't work:** does the Local Network switch fix deploying over USB-C on our Macs?

### New motor controller

Has to wait, but you can test these on the 2026 robot or a spare SPARK:

- **Update the firmware:** does the update work while the CAN ID is still 0?
- **Use recovery mode:** what does the app show when a recovery install is done?
- **Put it on the robot:** can the app show a SPARK's settings while our robot code is running?

### Swerve offsets and drivetrain check

Has to wait, but you can test these on the 2026 robot:

- **Check the SPARK's own offset:** do any of our SPARKs have an offset saved now?
- **Type the new zero rotation:** when our wheels are at zero, are the bevel gears on the robot's left?
- **Type the new zero rotation:** is the table right? Do the page on a module that hasn't changed, up to the answer from the table. Then compare it with the number in the code. They should be close, or about 6.28 apart.

Has to wait:

- **Check it on blocks:** is it still Blue 1 in our 2027 code?
- **Drive it on the floor:** how do we connect to the 2027 robot without a cable?

## Bench exercises

### Read the onboard gyro

Answer now:

- **When to use this:** which navX do we have? The name is on its label. Studica's 2027 library names only the navX3.

### Run a motor from our code

Has to wait:

- **Wire the CAN bus:** which cable do we use, and is S0 the port we want?
- **Check that the Systemcore sees the SPARK:** does leaving REV's app there get in the way of our robot code?

### Hold a set speed

Has to wait:

- **Find the feedforward:** what are good first numbers for the bench motor? Someone has to try it.
- **Find the feedforward:** is 1 volt the right place to stop if the motor hasn't turned? It's an estimate from the reviews, so a mentor has to check it.

## Lessons

### Work together in Git

Has to wait for two students to try it:

- **Copy the repository to your laptop:** do the buttons work as written, on Windows and on a Mac?
- **Get a branch ready to test on the robot:** do the buttons work as written on the software laptop, and can it send a branch back to GitHub?
- **Review a pull request:** does the button on GitHub still say "Review changes"?

### Set up base robot code

Has to wait for a student to try it:

- **Start the simulation:** do the steps in VS Code, the simulation window and AdvantageScope work as written, on Windows and on a Mac?

### Make a new subsystem

Has to wait for a student to try it:

- **Add the snippet file:** do the steps work as written in the apps, on Windows and on a Mac?

### Find a problem using a log

Answer now:

- **Connect to the robot with a cable:** is **DS** the radio port we used on the 2026 robot? The radio's maker shows a laptop there.
- **Share the log with the team:** can you add a file to our Drive folder with nobody signed in to Google? Try it in a private browser window.

Has to wait:

- **Record a run:** do the steps up to "Put the code back" work as written, on Windows and on a Mac?
- **Get a log from a real robot:** does the software laptop show the stick's format as described?
- **Get a log from a real robot:** does a Systemcore save a log to a USB stick, and can AdvantageScope download it?

### Build a driver dashboard

Has to wait for a student to try it:

- **Connect Elastic to the simulation:** do the steps work as written in the apps? Try Windows first.

### Connect the dashboard to our code

Has to wait:

- **Test the warning:** do the steps before "Use it with the 2026 robot" work as written in the apps? Try Windows first.
- **Test the warning:** does the warning show up when you unplug a real SPARK MAX?
- **Use it with the 2026 robot:** is Elastic under Dashboard Type on the drivers' laptop, and which copy opens? **Help**, then **About**, should say 2026.1.1.

## Other pages

### Learn Java

Has to wait for a student to try it:

- **FRC Java Koans:** do they open and run in WPILib 2027's VS Code? We ran the first 8 with Java 25, outside it.

## What the reviewers found

Two AI reviewers read every page. One checked each fact at its source. The other read as a new student. We fixed most of what they found. An AI review is not a robot test, so every section still says "not yet tested".

On December 26, 2026, seven more AI reviews read the pages again, most of them for safety. We fixed what they found.

### Where they disagreed

- **Read the onboard gyro, "When to use this":** the student reviewer wanted the sentence about the navX and WPILib's library list taken out, because it is extra reading. The fact reviewer wanted it kept, because it is what the source shows. We kept it, with its date, and the owner agreed.

### What we left alone, and why

- **Swerve, a second check of the encoder's direction:** the fact reviewer wanted students to read the encoder twice, with the wheel turned a little in between, to see if it counts backward. A new module uses the same code as the old one, the page already checks that the encoder moves, and a wheel that counts backward shows up in the check on blocks.
- **Swerve, a check of every stick and button number:** the fact reviewer wanted students to compare the gamepad's numbers with our code before they enable. We don't have those numbers on a public page. The first run is on blocks with a small push of one stick.
- **Swerve, the name of the file with the zero rotations:** AdvantageKit's template keeps them in `DriveConstants.java`. Our 2026 code has them in `Constants.java`, so the page says that.
- **Swerve, the repeated "this waits" lines:** the student reviewer found them long. Students jump straight to a section from a link, so each one says it.
- **Home page, the CAD site button:** the student reviewer found it distracting. The two sites are partners, so we kept it, but made the laptop page the main button.
- **Make a new subsystem, checking the current limit on real hardware:** the lesson only runs in simulation. The motor controller page checks it.
- **Things nobody can fill in yet:** the exact PDH terminals for the Systemcore, and how to reach the 2027 robot without a cable. Each has a question above. The code for the motor exercises isn't written yet, and the button that resets the heading depends on our 2027 code.
- **40 A breakers on the 2027 robot:** we use 40 A for every SPARK. Check that number against the 2027 game manual when it comes out.
