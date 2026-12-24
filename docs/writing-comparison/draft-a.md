# Draft A: New motor controller

## When to use this

Use this when you add or replace a SPARK MAX or SPARK Flex. You'll set the firmware and CAN ID over USB, spin a motor on the bench, then set the current limit in robot code.

> **Where to stop on the 2027 robot**
>
> You can finish the bench test. [REVLib](https://github.com/wpilibsuite/SystemcoreTesting#third-party-library-compatibility-by-wpilib-version), REV's code library, has no release yet for WPILib 2027.1 beta. Stop before the code steps.

## What you need

- Safety glasses and a way to clamp or bolt down the motor
- A SPARK MAX with a NEO or NEO 550, or a SPARK Flex with a NEO Vortex
- A motor out of the mechanism or a spare that spins freely
- For the Flex, the four supplied M3 x 25 mm screws and a 2.5 mm hex key
- A 12 V battery, 120 A main breaker and Power Distribution Hub (PDH) already wired for the test, with a breaker for the SPARK
- A wire stripper if the power wire ends aren't bare
- A USB-C cable that carries data and a straightened paper clip or SIM card tool for recovery
- Internet access and REV Hardware Client 2, version 1.6.0
- 64-bit Windows 10 or 11, or macOS 15 or later. For Linux, follow [REV's installation guide](https://docs.revrobotics.com/rev-hardware-client-2/rhc2/overview).
- The robot project in WPILib's VS Code

## Safety

- Wear safety glasses and tie back long hair.
- Before cutting power or removing a motor that holds up an arm or lift, lower that part all the way or support it with something solid. It could drop.
- Before touching wiring, press the red button on the main breaker. The lever pops out. Unplug the battery and USB. USB alone can keep the SPARK lit.
- Clamp or bolt down the motor. It can jump off the table. Leave the shaft bare for the first spin.
- Warn everyone nearby before running a motor. If you hear clicking or see smoke when you switch on, trip the main breaker immediately.

> **Question for the owner**
>
> What do we use to support an arm or lift while its motor is out?

## Steps

### Install REV Hardware Client 2

Close the older REV Hardware Client if it's open. Go to [REV's download page](https://rhc2.revrobotics.com/download/download.html).

**Windows**

1. Click **Download for Windows**.

2. Run the installer.

3. Open REV Hardware Client 2 while online so it can download drivers.

4. If you see "No DFU Drivers Found", click **Install Drivers**. You'll need an administrator account.

**Mac**

1. Open the Apple menu and choose **About This Mac** to check your chip.

2. Click **Download for Apple silicon** or **Download for Intel** to match.

3. Unzip the download.

4. Drag the app into **Applications**. It can't see a SPARK in recovery mode anywhere else.

5. Open REV Hardware Client 2 while online so it can download drivers.

**You should see:** the **Hardware** tab with "No Hardware Detected" if nothing is plugged in.

### Choose a CAN ID

The yellow and green CAN wires carry messages. Devices on the same pair of wires share a bus. Your code finds the SPARK by its ID, wherever you plug it in.

1. Open `Constants.java` in the robot project.

2. Find `CANIds`.

3. For a new SPARK, choose an unused number from 1 to 62. A MAX and a Flex on the same bus need different IDs. The app can only check devices it sees right now.

   > **Question for the owner**
   >
   > For a replacement, should we reuse the old SPARK's ID?

   > **Question for the owner**
   >
   > Systemcore has several CAN buses. Will we list the bus in `CANIds`? Can we reuse a number on a different bus?

4. Label the SPARK with the chosen ID. For a replacement, check with the software mentor first.

   > **Question for the owner**
   >
   > What do we use to make the label?

### Check the firmware over USB

Start with the new SPARK disconnected from the robot. Leave CAN disconnected through the entire bench test. That way the app can change only the SPARK on USB. USB alone is enough to change settings.

1. Plug just the SPARK into the laptop with the USB-C cable.

   **You should see:** "Connected Devices". Alternating blue and orange is normal on USB alone.

2. Select the SPARK. If you see "Outdated REV Device", go straight to [recovery](#recover-a-spark-if-needed). Even a new SPARK can have firmware older than version 26.

3. Click **Take Control** if the app says it's read-only.

4. Check **Summary** → **Firmware**. For 2027, use a version starting with 27. The newest is **27.0.1** for both models.

   > **On the 2026 robot**
   >
   > Use **26.1.5** for a MAX or **26.1.6** for a Flex, even in recovery. Skip "(Latest)" because version 27 removes settings the 2026 code can use.

5. If the version is right, go to [Save the CAN ID](#save-the-can-id). Otherwise, open **Update**.

   > **Question for the owner**
   >
   > Does a normal update work while a new SPARK still has ID 0? We're doing firmware first because recovery erases the ID.

6. Choose the version for your robot in **Firmware Version**.

7. Click **Download & Install** or **Install**. Leave USB plugged in while the progress bar moves.

   **You should see:** "Update Completed". Go to [Save the CAN ID](#save-the-can-id).

### Recover a SPARK if needed

Use [recovery](https://docs.revrobotics.com/rev-hardware-client-2/rhc2/recovery) only for an outdated device or an interrupted update. **It erases every setting, including the CAN ID.**

1. Unplug everything from the SPARK, including USB and main power.

2. Find the hole marked MODE. On a MAX it's on top near the black power wire. On a Flex it's beside the USB port.

3. Gently press and hold the button with the paper clip or SIM tool. Feel for a soft click. Don't use a pencil or anything sharp.

4. Keep holding the button as you plug USB back in. The light stays off.

5. Release the button when the computer makes a sound or the app shows the device.

6. Select **Recovery Device**. REV's guide calls it **DFU Device Bootloader**.

7. Under **Device Type**, choose **SPARK Max** or **SPARK Flex**. Check the model before continuing. The wrong choice can install the wrong firmware.

8. Under **Firmware Version**, pick the version for your robot from [the firmware step](#check-the-firmware-over-usb).

9. Start the install and wait for "Update Completed".

10. Unplug USB and plug it back in.

11. Select the SPARK again.

12. Open **Summary** → **Faults and Warnings** and click **Clear**.

### Save the CAN ID

A new SPARK starts at ID 0. Until you change it, you can't set the other parameters or run the motor.

1. Click the light icon beside **CAN ID** at the top of the SPARK panel.

   **You should see:** your SPARK flash white and magenta for three seconds.

2. Type the number on the label into **CAN ID** and press Enter.

   **You should see:** "CAN ID updated successfully". The "Unsaved changes" tag means you'll lose the change when power goes off.

3. Click the round orange disk button at bottom right to save.

   **You should see:** "Parameters persisted successfully".

### Set up the first spin

1. Open **Configuration** → **Basic**. Check that **Motor Type** is `BRUSHLESS`. If you change it, click the orange disk to save. Brushed mode permanently damages a brushless motor.

   > **Question for the owner**
   >
   > Should we use our 20 A light-load limit for the bench test?

2. Under **Current Limits**, enter `20` in **Smart Current Stall Limit** and press Enter.

   **You should see:** "Set Smart Current Stall Limit to 20".

3. Click the orange disk to save the bench limit.

4. Unplug USB. Keep the battery unplugged and CAN disconnected.

5. Clamp or bolt down the motor with nothing on its shaft.

For a MAX, continue below. For a Flex, skip to [Dock a SPARK Flex](#dock-a-spark-flex).

### Wire a SPARK MAX

Keep the motor wires separate from the power wires marked V+ and V−. Mixing them up permanently damages the MAX. The wrong motor wire order can damage the motor.

1. Connect each NEO or NEO 550 wire to the matching MAX motor wire.

   | Motor wire | MAX |
   | --- | --- |
   | Red | A (red) |
   | Black | B (black) |
   | White | C (white) |

2. Plug the motor's small cable into **ENCODER**. The encoder reports rotation. The motor won't spin without it.

Go to [Connect bench power](#connect-bench-power).

### Dock a SPARK Flex

A NEO Vortex docks directly onto the Flex. A NEO or NEO 550 on a Flex needs a [SPARK Flex Dock](https://docs.revrobotics.com/brushless/spark-flex/overview/dock), which these steps don't cover.

1. Line up the round metal contacts on the Flex and the Vortex.

2. Press the two bodies together. A gap opposite the contacts is normal.

3. Tighten all four docking screws evenly in a crisscross pattern with the 2.5 mm hex key. Use 1.3 Nm if you have a torque wrench. Running with any screw missing can damage the Flex.

### Connect bench power

Keep the main breaker off, battery unplugged and USB out. The built-in power wires can't be replaced. Leave enough length for the robot.

> **Question for the owner**
>
> Which power setup and breaker do we use on the bench? [WPILib's wiring guide](https://docs.wpilib.org/en/2026/docs/zero-to-robot/step-1/intro-to-frc-robot-wiring.html) uses a 40 A breaker for one controller.

> **Question for the owner**
>
> Which connectors do we use on power and motor wires? REV recommends connectors and shows [how to crimp a Powerpole](https://docs.revrobotics.com/brushless/tips/anderson-connectors).

1. Check that the SPARK's breaker is pushed all the way into the PDH.

2. Match red (V+ or +) to red on the PDH and black (V− or −) to black. Reversing them permanently damages a MAX.

3. Strip about 0.5 in (12 mm) from each wire end if needed.

4. Lift the lever on the matching PDH motor terminal.

5. Push the bare wire all the way in.

6. Push the lever down.

7. Tug the wire. It should hold, with no loose strands outside. Repeat steps 4 through 7 for the other wire.

8. Have someone who didn't wire it check the colors before you connect the battery.

### Spin the motor both ways

Check again that the motor is secure, the shaft is bare and CAN is unplugged. If you see "Robot Heartbeat Detected", stop and check that CAN is unplugged. Don't count on the app to prevent a spin.

1. Plug the SPARK into the laptop over USB.

2. Connect the battery.

3. Push the main breaker lever back in. Trip it immediately if you hear clicking or see smoke.

   **You should see:** a slow magenta or cyan blink. **Stop if it blinks yellow or blue.** Switch off and check [Motor Type](#set-up-the-first-spin).

4. Select the SPARK and check that **CAN ID** still matches the label.

5. Open **Utilities** → **Run**.

6. Select **Duty Cycle** under **Control Type**. A setpoint of `1` means full power. Negative numbers reverse the motor.

7. Set **Setpoint** to `0` and press Enter. The app remembers the last value.

8. Warn everyone nearby and make sure they're clear.

9. Click **Run Motor**.

   **You should see:** a solid light and a still shaft. The button changes to **Stop Motor**. Click it or press the space bar to stop at any time.

   > **Question for the owner**
   >
   > Should we use `0.1` in each direction? A [NEO 550](https://docs.revrobotics.com/brushless/neo/550) could still reach about 1,100 RPM at that setting.

10. Enter `0.1` and press Enter.

    **You should see:** a green blink and a turning shaft.

11. Enter `0` and press Enter to stop the shaft.

12. Enter `-0.1` and press Enter.

    **You should see:** a red blink and the shaft turning the other way.

13. Click **Stop Motor**.

14. Press the red trip button on the main breaker.

15. Unplug the battery.

16. Unplug USB.

17. Lift each PDH lever to release the SPARK's power wires and pull them out.

18. If you used a spare motor, disconnect it. For a Flex, remove all four docking screws and pull straight apart gently.

**Stop here for the 2027 robot** until REVLib supports WPILib 2027.1 beta.

> **On the 2026 robot**
>
> Continue with the code and robot steps below.

### Set the current limit in code

Our code resets the SPARK's settings at startup. The CAN ID stays, but a missing current limit goes back to 80 A. A breaker protects against electrical fires. The current limit protects the motor.

1. For a replacement, find the controller in the robot project using its entry in `CANIds`. For a new SPARK, ask the software mentor to help add it before you continue.

   > **Question for the owner**
   >
   > Where do we set each controller's limit? For a new SPARK with no code yet, how do we add it and its ID?

2. Check that the code uses `SparkMax` for a MAX or `SparkFlex` for a Flex.

3. Choose the team's limit.

   | Motor or job | Limit |
   | --- | --- |
   | NEO 550 or light load | 20 A |
   | Drive, shooter or magazine | 50 A |

   > **Question for the owner**
   >
   > Which mechanisms count as light loads? Is the magazine the part that holds game pieces on our robots?

   > **Question for the owner**
   >
   > For a NEO Vortex, do we use 50 A or the [80 A REV suggests](https://docs.revrobotics.com/brushless/spark-flex/gs/make-it-spin)?

4. Set the limit in amps with REVLib's `smartCurrentLimit`. For example, the REVLib call for 50 A is `config.smartCurrentLimit(50);`.

5. Click the WPILib icon at the top right of VS Code and choose **Build Robot Code**.

   **You should see:** "Build Successful" in the **Terminal** panel at the bottom.

### Install the SPARK on the robot

1. Put the robot on blocks with the wheels off the ground.

2. Check that the arm or lift is down or supported, the main breaker is off, and the battery and USB are unplugged.

3. If the old SPARK is still installed, disconnect it. A Flex comes off the mechanism with the motor. To separate them, remove all four docking screws and pull straight apart gently.

4. If the robot's motor isn't attached to the new SPARK yet, [wire the MAX](#wire-a-spark-max) or [dock the Flex](#dock-a-spark-flex) to the robot's motor.

5. Put any gears or couplers back on the shaft.

6. Mount the motor on the mechanism. The Flex mounts by its face with the Vortex attached. Screws more than 0.25 in deep in the front face permanently damage the Flex.

7. Connect the SPARK to the robot's PDH using the [same power wiring steps](#connect-bench-power).

8. Connect CAN, yellow to yellow and green to green. One swap can interrupt the whole bus.

   - **MAX** — Find the CAN port on the end with the power wires and USB.
   - **Flex** — Use the built-in pin and socket connectors. Secure each joint with the supplied clip.

9. Have someone else check the wire colors.

### Test the mechanism

1. Connect the battery.

2. Push the main breaker lever in. Keep the robot disabled.

   **You should see:** a slow magenta or cyan blink.

3. Click the WPILib icon in VS Code and choose **Deploy Robot Code** to send the code to the robot. Leave power on until it finishes. Interrupting a deploy can corrupt files.

   **You should see:** "Build Successful" in **Terminal**.

   > **Question for the owner**
   >
   > Can we check IDs over USB in REV Hardware Client 2 while robot code runs? REV describes a USB lockout after a SPARK connects to a roboRIO.

4. Make sure USB is out of the SPARK.

5. Warn everyone nearby and wait until they're clear.

   > **Question for the owner**
   >
   > Should the software mentor watch the first run of each mechanism?

6. With the software mentor watching, enable the robot.

7. Run just this mechanism slowly.

## Done when

- The SPARK kept the ID on its label after power went off and back on.
- The bare shaft turned both ways and stopped on command.
- The deployed code sets the team's current limit and moves the intended mechanism in the right direction.

## If it doesn't work

Switch off and unplug the battery and USB before checking any wiring.

- **No SPARK in the app.** Check internet access. Close other apps using the SPARK. Reconnect USB, flip the USB-C plug over or try a USB-A to USB-C data cable.
- **Dark or dim light after an interrupted update.** Use [recovery](#recover-a-spark-if-needed).
- **"CAN ID already in use for this device type".** Check the other connected controllers and `CANIds`. To correct a saved ID, enter the right number and save again. **Undo** skips the ID.
- **No spin or "No 12V Detected".** Check main power and the saved ID. If the SPARK was connected to a roboRIO, disconnect CAN with power off, then turn power back on.
- **Orange and magenta.** Check the MAX encoder cable or all four Flex docking screws.
- **Red and yellow.** Check the CAN wire colors along the bus.
- **Orange and cyan.** Switch off immediately. There may be a short circuit or too much current.
- **Orange and red on a Flex.** Check that the firmware matches the hardware.
- **Mechanism moves backward.** Fix `inverted` in code. Don't swap motor wires.
- **Still stuck?** Tell the software mentor which step you're on, what the light does and what the app says.
