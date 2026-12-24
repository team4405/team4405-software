# Draft B: New motor controller

## When to use this

Use this page when you add a SPARK MAX or SPARK Flex, or replace one.

### What you are setting

| Setting | What it does | Where you set it |
| --- | --- | --- |
| Firmware | The software inside the controller. Its year has to match the robot's year. | REV Hardware Client 2 |
| CAN ID | The number our code uses to find this controller. | REV Hardware Client 2 |
| Current limit | How much current the motor can use. It keeps the motor from burning out. | Our robot code |

CAN is the pair of yellow and green wires that carries messages between the robot's devices.

A current limit set only in REV Hardware Client won't last. Our code resets the controller's settings every time it starts. The CAN ID is not reset.

## What you need

- A SPARK MAX with a NEO or NEO 550, or a SPARK Flex with a NEO Vortex
- The motor this controller will run, or a spare of the same type
- A Windows 11 computer, or a Mac with macOS 15 or newer
- REV Hardware Client 2, version 1.6.0 or newer. Install it if you don't have it.
- Our robot project, open in the VS Code that came with WPILib. See which WPILib to open.
- A USB-C cable that carries data. Some cables only charge.
- Label tape and a marker
- Safety glasses
- A clamp or bolts to hold the motor still
- A wire stripper
- For a SPARK Flex: the four screws that came with it, and a 2.5 mm hex key
- A paper clip, in case you need recovery mode
- Power for the test, already wired together: a 12 V battery, a 120 A main breaker, and a Power Distribution Hub (PDH) with a 40 A breaker for the controller. This page doesn't show how to wire those to each other.

> **Question for the owner**
>
> What do we power a loose controller from: the bench rig, or something else? Is it always a 40 A breaker?

## Safety

- **The motor will spin.** For the first spin, keep the motor off the robot, with nothing attached to the shaft: no gear, belt, wheel or coupler.
- **A loose motor can jump off the table.** Clamp it or bolt it down before you run it.
- **Stay clear.** Wear safety glasses, tie back long hair, and tell everyone nearby before you run a motor.
- **Wire with the power off.** Turn off the main breaker and unplug the battery before you touch any wire, on the table or on the robot.
- **Know the main breaker.** To turn it off, press its red button. A lever pops out. To turn it on, push the lever back in.
- **Check the wire colors.** Swapping red and black, or motor wires and power wires, ruins a SPARK MAX for good.
- **If you hear clicking or see smoke,** turn off the main breaker right away.

## Steps

### Pick a CAN ID

Every controller on the robot needs its own CAN ID. If two have the same one, our code can't tell them apart.

1. Open `Constants.java` in our robot project.

2. Find `CANIds`. It lists the IDs we already use.

3. Pick your number.

   - **Adding a controller:** pick a number from 1 to 62 that is not in the list. Don't use 0. It means "not set up yet".
   - **Replacing a controller:** use the old controller's ID, so our code still finds it.

   > **Question for the owner**
   >
   > When we replace a controller, do we reuse its ID? Systemcore has more than one CAN bus (a set of devices joined by the same CAN wires). Will `CANIds` say which bus a controller is on, and can two buses use the same ID?

4. Write the number on a label.

5. Stick the label on the new controller, where you can still read it on the robot.

   **You should see:** one number on the controller. If you are adding a controller, no line in `CANIds` has that number yet.

   > **Question for the owner**
   >
   > What do we make labels with?

### Take out the old controller

Skip this section if you are adding a controller.

> **An arm or lift can drop**
>
> If this motor holds up an arm or a lift, that part could drop when you turn the power off or take the motor out. Before you start, lower it all the way, or hold it up with something solid. Keep everyone out from under it.

> **Question for the owner**
>
> How do we hold up an arm or a lift while its motor is out?

1. Turn off the robot's main breaker.

   **You should see:** the lights on the controllers go off.

2. Unplug the battery.

3. Unplug the old controller's CAN wires.

4. Find the old controller's red and black wires at the PDH.

5. Lift the lever over each of those two wires and pull the wire out.

6. Do the steps for your controller.

   **SPARK MAX**

   1. Unplug the three thick motor wires.
   2. Unplug the motor's small encoder cable. The encoder is the sensor that tells the controller how the motor is turning.
   3. Take the old controller off the robot.
   4. If you don't have a spare motor, take the motor off the robot too.

   **SPARK Flex**

   1. Take the motor and controller off the robot together.
   2. Take out the four screws that hold the controller to the motor.
   3. Pull the controller gently straight off the motor.

### Update the firmware

Do this before you set the CAN ID. If the update goes wrong, the fix erases the ID.

1. Check that the new controller's CAN wires and power wires aren't connected to anything.

2. Open REV Hardware Client 2.

3. Plug the controller into your computer with the USB-C cable.

   **You should see:** the controller's light changing between blue and orange. That is normal on USB power. The controller shows up in the app under **Connected Devices**.

4. Read the controller's name in the app. If it says "Outdated REV Device", stop here and go to [Use recovery mode](#use-recovery-mode).

5. Click the controller.

6. If the app says it is read-only, click **Take Control**.

7. Click the **Update** tab.

8. Open the **Firmware Version** menu.

9. Pick the newest version that starts with **27**. In December 2026 that was 27.0.1.

   > **On the 2026 robot**
   >
   > Pick the newest version that starts with **26**, not the one marked "(Latest)". In December 2026 that was 26.1.5 for a SPARK MAX and 26.1.6 for a SPARK Flex.

10. Click **Download & Install**. The button may say **Install** or **Re-install** instead.

11. Wait for it to finish. Don't unplug anything while it works.

    **You should see:** a progress bar, then "Update Completed".

    > **Question for the owner**
    >
    > Does the update work while the CAN ID is still 0? REV's docs don't say. If it doesn't, do [Set the CAN ID and a test limit](#set-the-can-id-and-a-test-limit) first, then come back.

12. Click the **Summary** tab.

13. Find **Firmware**.

    **You should see:** the version you picked.

### Use recovery mode

Skip this section unless the app said "Outdated REV Device", or an update stopped partway and the light is now dark or dim. A brand new controller can need this too.

Recovery mode erases every setting on the controller, including the CAN ID.

1. Unplug everything from the controller, including USB.

2. Find the Mode button. It is inside a small hole marked **MODE**. On a SPARK MAX, the hole is on top, near the black power wire. On a SPARK Flex, it is beside the USB port.

3. Straighten a paper clip. Don't use anything sharp, and don't use a pencil.

4. Gently press the Mode button with the paper clip and hold it down. You should feel a soft click.

5. Keep holding the button and plug in the USB cable. The light stays off. That is normal here.

6. Wait a few seconds, until the computer makes a sound or a device shows up in the app.

7. Let go of the button.

   **You should see:** "Recovery Device" or "DFU Device Bootloader" under **Connected Devices**. The name depends on the app's version.

8. Click that device.

9. Open the **Device Type** menu.

10. Pick **SPARK Max** or **SPARK Flex**. Read the name on the controller to be sure. The wrong choice can install the wrong firmware.

11. Open the **Firmware Version** menu.

12. Pick the newest version that starts with **27**. It may be picked for you.

    > **On the 2026 robot**
    >
    > Pick the newest version that starts with **26**.

13. Click the install button and wait for it to finish.

14. Unplug the USB cable.

15. Plug the USB cable back in.

    **You should see:** the controller listed by its own name, with its light changing between blue and orange.

16. Click the controller.

17. Click the **Summary** tab.

18. Under **Faults and Warnings**, click **Clear**.

### Set the CAN ID and a test limit

A new controller has ID 0. The motor won't run until you change it. A new controller also lets the motor use up to 80 A, so set a lower limit before the first spin.

1. Check that the controller is plugged in by USB, and that its CAN wires and power wires aren't connected to anything.

2. Click the controller in the app.

3. Click the small light icon beside the **CAN ID** box.

   **You should see:** the light on your controller flash white and magenta for 3 seconds. If a different controller flashes, you picked the wrong one.

4. Type the number from your label into the **CAN ID** box.

5. Press Enter.

   **You should see:** "CAN ID updated successfully", and an "Unsaved changes" tag on the controller. The new ID is not saved yet.

6. Click the **Configuration** tab.

7. Click **Basic**.

8. Find **Motor Type**.

   **You should see:** `BRUSHLESS`. If it says anything else, change it. The wrong type ruins the motor when it runs.

9. Click **Current Limits**.

10. Find **Smart Current Stall Limit**.

11. Type `20` in that box and press Enter. This limit is only for the first spin. Our code sets the real one later.

    **You should see:** a message that the limit is set to 20.

12. Click the round orange button with a disk on it, at the bottom right. It saves all your changes. REV calls this *Persist Parameters*.

    **You should see:** "Parameters persisted successfully".

13. Unplug the USB cable.

14. Plug it back in.

    **You should see:** the ID on your label. If it is 0 or the old number, go back to where you typed the ID.

15. Click the controller.

16. Click the **Configuration** tab.

17. Click **Current Limits**.

18. Find **Smart Current Stall Limit** again.

    **You should see:** 20. If it says anything else, go back to where you typed `20`.

19. Unplug the USB cable.

### Wire the motor and power

Do this on a table, not on the robot. Leave the CAN wires unconnected until after the first spin.

1. Turn off the main breaker.

2. Unplug the battery.

3. Take everything off the motor's shaft.

4. Do the steps for your controller.

   **SPARK MAX**

   1. Look at the ends of the three thick wires on the motor and on the controller. If they don't have connectors that fit together, stop and ask the software mentor.
   2. Push the red connectors together. The controller's red wire comes out next to the letter **A**.
   3. Push the black connectors together. The controller's black wire comes out next to the letter **B**.
   4. Push the white connectors together. The controller's white wire comes out next to the letter **C**.
   5. Plug the motor's small encoder cable into the port marked **ENCODER**. The motor won't spin without it.

   **SPARK Flex**

   1. Line up the round metal contacts on the SPARK Flex and the NEO Vortex.
   2. Press them together until the two bodies meet. A small gap on the side away from the contacts is normal.
   3. Put in all four screws. Never run the motor without them.
   4. Tighten them a little at a time, in a crisscross pattern, until they are tight.

   This page doesn't cover a NEO or NEO 550 on a SPARK Flex. That needs a part called the SPARK Flex Dock.

   > **Question for the owner**
   >
   > Which connectors do we use on motor wires and power wires? REV says [Anderson Powerpoles](https://docs.revrobotics.com/brushless/tips/anderson-connectors) are a popular choice.

5. Look at the ends of the controller's power wires. They are the thick red wire next to **+** or **V+**, and the thick black wire next to **-** or **V-**. Each needs about 0.5 inch (12 mm) of bare metal.

6. If the metal isn't bare, take off that much of the plastic with the wire stripper. Don't cut the wires short. They can't be replaced.

7. Find a pair of motor terminals on the PDH: one red, one black.

8. Lift the red terminal's lever.

9. Push the red wire all the way in.

10. Push the lever down.

11. Do the same with the black wire and the black terminal.

12. Tug each wire gently.

    **You should see:** no wire moves, and no loose strands stick out.

13. Check that the breaker for that pair of terminals is pushed all the way in.

14. Clamp or bolt the motor down. If you put bolts into the front of a SPARK Flex, they must go in no more than 0.25 inch, or they will damage it.

15. Ask someone who didn't do the wiring to check every color.

    **You should see:** red to red, black to black and white to white, all the way along.

### Spin the motor

1. Check that there is nothing on the shaft, the motor is held down and the CAN wires aren't connected.

2. Tell everyone nearby that you are about to run a motor.

3. Keep your hands away from the shaft.

4. Plug in the battery.

5. Turn on the main breaker.

   **You should see:** a slow blink, magenta or cyan.

   If the slow blink is yellow or blue, the motor type is wrong. Don't run the motor. Fix it like this:

   1. Turn off the main breaker.
   2. Plug the USB cable into the controller and your computer.
   3. Set **Motor Type** to `BRUSHLESS` and save, as you did in [Set the CAN ID and a test limit](#set-the-can-id-and-a-test-limit).
   4. Unplug the USB cable.
   5. Keep your hands away from the shaft, and go back to the step where you turn on the main breaker.

6. Plug the USB cable into the controller and your computer.

7. Click the controller in the app.

8. Click the **Utilities** tab and find **Run**.

9. Check that **Control Type** says **Duty Cycle**. That means you set the motor's power directly.

10. Find **Setpoint**. It is how much power to use: 0 is stopped and 1 is full power.

11. If **Setpoint** isn't 0, type `0` and press Enter. The app can remember an old number.

    **You should see:** 0 in the **Setpoint** box.

12. Click **Run Motor**. To stop at any time, click **Stop Motor** or press the space bar.

    **You should see:** the light stops blinking and stays on. The motor doesn't turn yet.

13. Type `0.1` in **Setpoint** and press Enter. This is 10% power.

    **You should see:** the motor turns, and the light blinks green.

    > **Question for the owner**
    >
    > Is 0.1 right for the first spin? With nothing on the shaft, a NEO 550 could turn at about 1,100 RPM.

14. Type `-0.1` and press Enter.

    **You should see:** the motor turns the other way, and the light blinks red.

15. Click **Stop Motor**.

    **You should see:** the motor stops.

16. Turn off the main breaker.

17. Unplug the battery.

18. Unplug the USB cable.

19. Find the controller's red and black wires at the PDH.

20. Lift the lever over each of those two wires and pull the wire out.

21. If you used a spare motor, take the controller off it.

    - **SPARK MAX:** unplug the three thick motor wires and the small encoder cable.
    - **SPARK Flex:** take out the four screws, then pull the controller gently straight off the motor.

22. Unclamp or unbolt the motor.

23. If you took anything off the robot's motor shaft, such as a gear or a coupler, put it back. Don't run the motor on the table after that.

### Set the current limit in code

> **Not ready for the 2027 robot yet**
>
> REVLib is REV's code for running SPARK controllers. On December 23, 2026, it did not have a version for the WPILib 2027.1 beta. Until it does, you can't finish this section or the next one on the 2027 robot. Check [WPILib's list](https://github.com/wpilibsuite/SystemcoreTesting#third-party-library-compatibility-by-wpilib-version).

| Motor or job | Usual limit |
| --- | --- |
| NEO 550, or any light load | 20 A |
| Drive, shooter or magazine (the part that holds game pieces) | 50 A |

> **Question for the owner**
>
> Is 50 A also right for a NEO Vortex? REV suggests 80 A for it. What counts as a light load? Is "the part that holds game pieces" right for the magazine?

Don't skip this. With no limit in our code, the controller goes back to 80 A, and a NEO 550 held still at 80 A failed in about 2 seconds in REV's test.

1. If you are adding a controller, add its ID to `CANIds` in `Constants.java`. Name it for its job. If you reused an old ID, skip this step.

2. Open the file for the mechanism this motor moves.

3. Find the line that creates the controller. If you are adding a controller, there is no line yet. Ask the software mentor to help you write one, and look at how that file or a similar one makes a controller.

4. Check the type on that line. It should say `SparkMax` for a SPARK MAX, or `SparkFlex` for a SPARK Flex. If it says the wrong one, change it everywhere it is used for this controller.

5. Find where that controller's settings are made, and look for `smartCurrentLimit`. If it isn't there, add it.

   > **Question for the owner**
   >
   > Where in our code is each controller's current limit set? How do we add a new controller?

6. Set the number from the table. For a 50 A limit, the line looks like this:

   ```java
   config.smartCurrentLimit(50);
   ```

   Our code may use a different name in place of `config`.

7. Save the file.

8. Click the WPILib icon at the top right of VS Code.

9. Choose **Build Robot Code**.

   **You should see:** "Build Successful" at the bottom of the window.

### Put it on the robot

1. Turn off the robot's main breaker.

2. Unplug the battery.

3. Put the motor and controller in place. If you used a spare motor on the table, use the real one now.

4. Connect the motor and power the same way you did on the table.

5. Connect the CAN wires: yellow to yellow, green to green. A swapped pair can stop every controller on the bus.

   - **SPARK MAX:** plug the CAN cable into the port on the end with the power wires. It is the one that isn't USB.
   - **SPARK Flex:** join the controller's own yellow and green wires to the ones on the robot. Put a clip on each connector so it can't pull apart.

6. Put the robot on blocks so its wheels are off the ground.

7. Tell everyone to keep their hands away from the robot.

8. Plug in the battery.

9. Turn on the main breaker.

   **You should see:** a slow blink on the new controller, magenta or cyan.

10. Connect your computer to the robot, the way you do to send it code.

11. Check that the robot is disabled.

12. Click the WPILib icon in VS Code.

13. Choose **Deploy Robot Code**. Deploy means send our code to the robot. Don't turn the robot off while it works.

    **You should see:** "Build Successful", and the new controller still blinking slowly.

14. Plug the USB cable into the new controller.

15. Open REV Hardware Client 2. Only look. Don't change or run anything.

    **You should see:** the controllers on the same CAN bus. The new ID is there once, and no other controller has it.

    > **Question for the owner**
    >
    > Does this work while our robot code is running? REV says a SPARK can lock out USB after it has been connected to a roboRIO.

16. Click the new controller.

17. Click the **Configuration** tab.

18. Click **Current Limits**.

19. Find **Smart Current Stall Limit**.

    **You should see:** the limit you set in code. If the code limit is 20, this can't show that the code worked, because you set 20 for the first spin too.

20. Unplug the USB cable. Don't leave it near anything that moves.

21. Ask the software mentor to watch the first run.

    > **Question for the owner**
    >
    > Should the software mentor watch the first run on the robot?

22. Tell everyone nearby that the robot is about to move.

23. Check that all hands, hair and tools are clear of it.

24. Enable the robot.

25. Run only this mechanism, slowly.

    **You should see:** the right mechanism moves, in the right direction.

26. Disable the robot.

## Done when

- The label on the controller, the ID in REV Hardware Client and the ID in `CANIds` are all the same number.
- The firmware version starts with 27 on the 2027 robot, or 26 on the 2026 robot.
- Our code sets a current limit for this controller.
- The right mechanism moves in the right direction, and the light shows no problem.

## If it doesn't work

- **The app doesn't show the controller.** Unplug the USB cable and plug it back in. Turn the USB-C plug over. Try a USB-A to USB-C cable that carries data. Check that you have internet, and close the older REV Hardware Client.
- **You typed the wrong CAN ID.** Type the right one, press Enter and save again. The app's **Undo** does not undo a CAN ID.
- **You changed the wrong controller.** Set that one back to the number on its label, and save.
- **The app says "CAN ID already in use for this device type".** Another controller that is connected right now has that number. Check the labels and `CANIds`. The app can't warn you about a controller that isn't connected.
- **The ID went back to the old number.** It wasn't saved. Do [Set the CAN ID and a test limit](#set-the-can-id-and-a-test-limit) again, and don't skip the round orange button.
- **The motor won't spin.** Check that the CAN ID isn't 0. Check that main power is on. The app says "No 12V Detected" if it isn't. On a SPARK MAX, check the encoder cable. If the CAN wires were connected, unplug them, then turn the power off and on.
- **The motor turns the wrong way on the robot.** Disable the robot. Fix the direction in code, with `inverted`. Never swap motor wires to fix it.
- **The light changes between two colors.** Find it here:

  - **Blue and orange:** there is no main power, or only USB power. Turn on main power if you need it.
  - **Orange and magenta:** the controller can't read the motor's sensor. Turn off the power. On a SPARK MAX, check the encoder cable. On a SPARK Flex, check the four screws.
  - **Red and yellow:** there is a problem on the CAN bus. Turn off the power. Check the CAN wires and their colors.
  - **Orange and cyan:** there may be a short circuit or too much current. Turn off the power. Check every wire before you try again.
  - **Orange and red, on a SPARK Flex:** the wrong firmware is installed. [Use recovery mode](#use-recovery-mode) and check **Device Type**.

- **Still stuck?** Ask the software mentor. Say which step you are on and what you see.
