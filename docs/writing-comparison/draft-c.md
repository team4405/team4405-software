# Draft C: New motor controller

## When to use this

Use this page when adding or replacing a SPARK MAX or SPARK Flex motor controller. You will update its firmware and CAN ID in REV Hardware Client 2, spin the motor on the bench with nothing on the shaft, set the current limit in robot code, and test it on the robot.

This page is for the 2027 robot, with notes for the 2026 robot. It does not cover a NEO or NEO 550 on a SPARK Flex, which needs a [SPARK Flex Dock](https://docs.revrobotics.com/brushless/spark-flex/overview/dock).

## What you need

- **REV Hardware Client 2** (newest is 1.6.0, December 18, 2026; needed for REVLib 2026 or newer)
- Windows 10 or 11 (64-bit), or macOS 15 or later (Apple silicon or Intel), with internet on first run to download drivers
- Data-capable USB-C cable (not charge-only)
- Test power, already wired together: 12 V battery, 120 A main breaker, and a Power Distribution Hub (PDH) with a breaker for the controller (WPILib uses 40 A; 2026 game manual rule R621 allows up to 40 A, one controller per breaker)
- Motor for the bench test: out of the mechanism with nothing on the shaft, or a spare motor that spins freely
- Clamp or bolts to hold the motor down
- For a SPARK Flex on a NEO Vortex: the 4 M3 x 25 mm docking screws, a 2.5 mm hex key, and a torque wrench (1.3 Nm) if you have one
- Wire stripper (if power wire ends are not bare) and connectors for power and motor wires (REV recommends connectors such as Anderson Powerpole; see REV's [Powerpole guide](https://docs.revrobotics.com/brushless/tips/anderson-connectors))
- Straightened paper clip or SIM card tool (only for recovery mode)
- Robot project open in the VS Code that comes with WPILib
- Safety glasses, with long hair tied back (event rule E101)

> **Question for the owner**
>
> What bench power setup do we use, and what breaker size should students put in the PDH for the test?

> **Question for the owner**
>
> Which connector type do we use on motor and power wires?

## Safety

- **Wear safety glasses and tie back long hair** (event rule E101).
- **Disconnect power before wiring or docking.** Trip the 120 A main breaker and unplug the battery before touching wires or docking a controller. Controller lights go off with the main breaker unless USB is plugged in.
- **Put the robot on blocks** with its wheels off the ground before powering it on.
- **Clamp or bolt the motor down before spinning it.** A loose motor can jump off the table.
- **Leave nothing on the motor shaft** for the first spin.
- **Tell everyone nearby before running a motor.** FRC motors quickly hurt people and break things.
- **Have someone else check wire colors before plugging in the battery.** Someone who did not do the wiring must check it. Reversing V+ and V-, or swapping motor and power wires, permanently damages a SPARK MAX.
- **Power off at once if you hear clicking or see smoke.** Trip the 120 A main breaker right away.
- **Follow SPARK Flex screw rules.** Never run a SPARK Flex without all 4 docking screws, or it can be damaged. Screws into the front face must go no more than 0.25 in deep, or it is permanently damaged.
- **Never run a brushless motor in brushed mode.** That permanently damages the motor.
- **Support arms and lifts before removing power or a motor.** Lower the part all the way or hold it up with something solid so it cannot drop.

> **Question for the owner**
>
> How should we hold up an arm or lift while its motor is powered off or removed?

## Steps

### Install REV Hardware Client 2

Already have REV Hardware Client 2? Skip to [Update the firmware](#update-the-firmware).

This is a different app from the older REV Hardware Client. Both can be installed, but do not open both at once.

**Windows**

1. Go to the [REV Hardware Client 2 download page](https://rhc2.revrobotics.com/download/download.html) and click **Download for Windows**.

2. Run the installer.

3. Connect to the internet and open **REV Hardware Client 2** so it can download drivers.

   **You should see:** The **Hardware** tab with "No Hardware Detected".

4. If it says "No DFU Drivers Found", click **Install Drivers** (or later use **About** and click **Install DFU Drivers**). This needs an administrator account.

**Mac**

1. Open the Apple menu and click **About This Mac** to check whether you have Apple silicon or Intel.

2. Go to the [REV Hardware Client 2 download page](https://rhc2.revrobotics.com/download/download.html) and click **Download for Apple silicon** or **Download for Intel**.

3. Unzip the file and drag **REV Hardware Client 2** into **Applications**. Outside **Applications**, it cannot see a controller in recovery mode.

4. Connect to the internet and open **REV Hardware Client 2** from **Applications** so it can download drivers.

   **You should see:** The **Hardware** tab with "No Hardware Detected".

On Linux (Ubuntu 24.04, Debian 12, or newer), see REV's [overview and installation page](https://docs.revrobotics.com/rev-hardware-client-2/rhc2/overview); files are on the [download page](https://rhc2.revrobotics.com/download/download.html).

### Update the firmware

Update firmware before setting the CAN ID because recovery mode erases the CAN ID. Keep battery power and CAN disconnected—USB alone powers the controller for settings and cannot spin a motor.

1. Plug the controller into your laptop with the USB-C cable (no battery, no CAN).

   **You should see:** The controller's light changes between blue and orange (normal on USB alone), and the controller shows under "Connected Devices" on the **Hardware** tab.

2. If the app shows **Outdated REV Device**, the firmware is older than 26 (this can happen on a brand-new controller). Follow [Recover a controller](#recover-a-controller) first.

3. Click the controller. If the app says it is read-only, click **Take Control**.

   **You should see:** A **CAN ID** box at the top, and tabs **Summary**, **Configuration**, **Utilities**, and **Update**.

4. On **Summary**, check **Firmware**. For the 2027 robot, it must start with `27` (newest is `27.0.1` for both controllers). If it already matches, skip to [Set the CAN ID](#set-the-can-id).

   > **On the 2026 robot**
   >
   > Pick a version starting with `26` (`26.1.5` for SPARK MAX, `26.1.6` for SPARK Flex), not "(Latest)". Version 27 removes settings that 2026 robot code can use.

5. Open **Update**, choose the version under **Firmware Version**, and click **Download & Install** (**Install** if downloaded, or **Re-install** if already on that version). Do not unplug during the update.

   **You should see:** "Updating..." with a progress bar, then "Update Completed". A normal update keeps all settings, including the CAN ID.

   > **Question for the owner**
   >
   > Does a normal firmware update work while a new controller is still at CAN ID 0, or must we set the CAN ID first unless recovery mode is needed?

### Recover a controller

Use this section only if the app shows **Outdated REV Device**, or if an interrupted update left the controller's light dark or dim. Otherwise, skip to [Set the CAN ID](#set-the-can-id).

Recovery mode erases all settings, including the CAN ID. On a Mac, the app must be in **Applications**.

1. Unplug everything from the controller: main power and USB.

2. Find the small **MODE** hole: on top near the black power wire on a SPARK MAX, or beside the USB port on a SPARK Flex.

3. Hold the button inside **MODE** with a straightened paper clip or SIM card tool. Use gentle pressure until you feel a soft click—nothing sharp and no pencil.

4. While holding **MODE**, plug in the USB-C cable.

   **You should see:** The light stays off. That is expected.

5. Wait a few seconds until the computer makes a sound or the app shows the device, then let go.

6. Select **Recovery Device** in the app (older REV docs call it "DFU Device Bootloader").

7. Set **Device Type** to **SPARK Max** or **SPARK Flex**. The wrong choice can install the wrong firmware.

8. Check **Firmware Version** (newest is selected by default) and install. Do not unplug until it finishes.

   > **On the 2026 robot**
   >
   > Change **Firmware Version** to a version starting with `26` (`26.1.5` for SPARK MAX, `26.1.6` for SPARK Flex).

9. Unplug USB, plug it back in, select the controller, open **Summary**, find **Faults and Warnings**, and click **Clear**.

### Set the CAN ID

CAN is a yellow-and-green wire pair that carries messages between devices on a bus. Robot code finds a controller by its CAN ID, not by where it is plugged in.

New controllers start at ID `0` (not set up): other settings cannot be changed and the motor will not run at `0`. Keep CAN disconnected so the app changes only the controller on USB.

1. Pick a CAN ID from `1` to `62` (`62` is safe; the app refuses `63`, and WPILib says `63` may be reserved). Each device on a bus needs its own ID, and SPARK MAX and SPARK Flex count as the same device type, so they cannot share an ID.

   - **New controller:** Pick an unused ID in `CANIds` in `Constants.java`.
   - **Replacement:** Reuse the old controller's ID.

   Systemcore has more than one CAN bus.

   > **Question for the owner**
   >
   > Should a replacement controller always reuse the old controller's CAN ID?

   > **Question for the owner**
   >
   > Because Systemcore has more than one CAN bus, will `CANIds` in `Constants.java` record the bus, and can two buses share an ID?

2. Optional check: click the light icon ("Identify device") beside the **CAN ID** box.

   **You should see:** The controller's light flashes white and magenta for 3 seconds.

3. Type your ID in the **CAN ID** box and press Enter.

   **You should see:** "CAN ID updated successfully" and an "Unsaved changes" tag. Without saving, it is lost at power off.

4. Click the round orange disk button at the bottom right (**Persist Parameters**).

   **You should see:** "Parameters persisted successfully". Saved IDs survive a power cycle. (**Undo** leaves the CAN ID out—to undo, type the old ID and save again.)

5. Label the controller with its CAN ID.

   > **Question for the owner**
   >
   > What do we use to make CAN ID labels for controllers?

### Wire a SPARK MAX for bench testing

Follow this section for a SPARK MAX with a NEO or NEO 550. Using a SPARK Flex? Skip to [Dock and wire a SPARK Flex for bench testing](#dock-and-wire-a-spark-flex-for-bench-testing).

Built-in power wires cannot be replaced, so do not cut them too short.

1. Confirm main power is off (120 A breaker tripped, battery unplugged) and CAN is disconnected. Keep CAN disconnected until the first spin is done.

2. Clamp or bolt down a motor with nothing on its shaft.

3. Connect motor wires: red to **A** (red), black to **B** (black), white to **C** (white). Wrong order prevents spinning and can damage the motor.

4. Plug the motor's small encoder cable (the sensor that reports rotation) into **ENCODER**. The motor will not spin without it.

5. Connect power to the test PDH: **V+** (red) to red, **V-** (black) to black. For bare wire in a PDH motor terminal, strip about 0.5 in (12 mm), lift the lever, push bare wire in with no loose strands outside, close the lever, and tug to test. Push the PDH breaker all the way in.

6. Have someone who did not do the wiring check the wire colors before connecting the battery.

### Dock and wire a SPARK Flex for bench testing

Follow this section for a SPARK Flex with a NEO Vortex. Already wired a SPARK MAX? Skip to [Run the first spin](#run-the-first-spin).

A SPARK Flex docks straight onto a NEO Vortex, replacing motor wires and an encoder cable. Its built-in power wires cannot be replaced, so do not cut them too short.

1. Confirm main power is off (120 A breaker tripped, battery unplugged) and CAN is disconnected. Keep CAN disconnected until the first spin is done.

2. Take a NEO Vortex with nothing on its shaft. Align the round metal contacts ("bullets") and press the bodies together. A small gap opposite the bullets is normal.

3. Tighten all 4 M3 x 25 mm screws evenly in a crisscross pattern with a 2.5 mm hex key (1.3 Nm with a torque wrench). Never run without all 4 screws.

4. Clamp or bolt the motor down. Keep any screws into the front face of the SPARK Flex to 0.25 in deep or less.

5. Connect power to the test PDH: **+** (red) to red, **-** (black) to black. For bare wire, strip about 0.5 in (12 mm), lift the PDH lever, push bare wire in with no loose strands outside, close the lever, and tug to test. Push the PDH breaker all the way in.

6. Have someone who did not do the wiring check the wire colors before connecting the battery.

### Run the first spin

1. Check safety: safety glasses on, long hair tied back, motor secured, shaft empty, CAN disconnected, and wire colors checked by someone else.

2. Plug in the battery and push the 120 A main breaker lever in. If you hear clicking or see smoke, press the red trip button at once.

   **You should see:** Slow blink magenta (coast) or cyan (brake). Slow blink yellow or blue means brushed mode—do not run it.

3. Plug in USB and select the controller in REV Hardware Client 2.

4. Open **Configuration**, then **Basic**, and verify **Motor Type** is `BRUSHLESS` (the default). If you change it, save with the orange disk button (**Persist Parameters**).

5. Set a temporary 20 A limit (factory default is 80 A): open **Configuration**, then **Current Limits**, click **Smart Current Stall Limit**, type `20`, and press Enter.

   **You should see:** "Set Smart Current Stall Limit to 20".

6. Save with the orange disk button (**Persist Parameters**). Saved limits survive a power cycle, though robot code sets its own later.

   **You should see:** "Parameters persisted successfully".

7. Open **Utilities**, then **Run**. Check that **Control Type** is **Duty Cycle** (share of full power, `-1` to `1`, where `0` is stopped and negative is reverse) and **Setpoint** is `0` (the app remembers the last setpoint).

8. Tell everyone nearby you are about to run the motor, then click **Run Motor** at setpoint `0`.

   **You should see:** Solid light, motor does not turn, button becomes **Stop Motor**.

9. Type `0.1` in **Setpoint** and press Enter.

   **You should see:** Light blinks green and the motor turns.

10. Type `-0.1` in **Setpoint** and press Enter.

    **You should see:** Light blinks red and the motor turns the other way.

    > **Question for the owner**
    >
    > Is `0.1` safe for the first spin on every motor, including a [NEO 550](https://docs.revrobotics.com/brushless/neo/550) (11,000 RPM free speed, so `0.1` could be about 1,100 RPM), or should we use a smaller number?

11. Click **Stop Motor** (or press the space bar).

12. Press the red trip button on the 120 A main breaker to cut power, then unplug the battery and USB.

13. Disconnect the controller from the test PDH (lift each lever to release the wire, then pull it out). Disconnect any spare motor (to undock a SPARK Flex with power off, remove all 4 screws and pull straight gently). Put any gears or couplers back on the robot motor's shaft.

### Set the current limit in robot code

Our robot code resets controller settings at startup (without changing the CAN ID), so a limit set only in REV Hardware Client 2 resets to 80 A. A breaker trips on heat after a time to stop fires; the current limit protects the motor. In REV's [locked-rotor test](https://docs.revrobotics.com/brushless/neo/locked-rotor-testing) of a stalled NEO 550, 20 A lasted 220 seconds while 80 A failed in about 2 seconds.

**Not possible yet on the 2027 robot:** REVLib (REV's code library) has no release yet for WPILib 2027.1 beta. See the [SystemcoreTesting compatibility table](https://github.com/wpilibsuite/SystemcoreTesting#third-party-library-compatibility-by-wpilib-version).

> **On the 2026 robot**
>
> This section works on the 2026 robot. Follow the steps below to set the limit and build the code.

Team current limits:

- **20 A** for NEO 550s and light loads
- **50 A** for drive, shooter, and magazine (the part that holds game pieces)

> **Question for the owner**
>
> For a NEO Vortex, should we use 50 A or the 80 A that [REV suggests](https://docs.revrobotics.com/brushless/spark-flex/gs/make-it-spin)?

> **Question for the owner**
>
> What counts as a "light load" on our robots, and is "magazine" the right word for the part that holds game pieces?

1. Open the robot project in the VS Code that comes with WPILib.

2. Check that the CAN ID is in `CANIds` in `Constants.java`, and that code uses the right class: `SparkMax` for a SPARK MAX, `SparkFlex` for a SPARK Flex (the wrong one triggers a Driver Station warning).

3. Set the current limit in amps. In REVLib (not our robot code), that looks like `config.smartCurrentLimit(50);`.

   > **Question for the owner**
   >
   > Where is each motor's current limit set in our code, and how should a student add a brand-new controller that has no code yet?

4. Click the WPILib icon at the top right of VS Code and choose **Build Robot Code**.

   **You should see:** "Build Successful" in the **Terminal** panel at the bottom.

### Install and test on the robot

1. Put the robot on blocks with its wheels off the ground.

2. Confirm the 120 A main breaker is off and the battery is unplugged before touching wiring.

3. Mount the motor and controller on the robot. A SPARK Flex mounts by its face so motor and controller go on as one piece (front-face screws no more than 0.25 in deep).

4. Wire power to the robot's PDH (red to red, black to black, breaker up to 40 A pushed all the way in) and wire motor and encoder cables for a SPARK MAX. Have someone else check the wire colors.

5. Connect CAN wires: yellow to yellow, green to green all along the bus. A swap can break communication for the whole bus.

   - **SPARK MAX:** The CAN port is on the end with the power wires, like the USB port.
   - **SPARK Flex:** Use the two built-in connectors (pins and sockets) and REV's clips to hold each joint.

6. Plug in the battery and push the 120 A main breaker lever in.

   **You should see:** With the robot on and disabled, the light blinks slowly in magenta or cyan.

7. Optional bus check: plugging USB into one SPARK can show the other SPARKs on its CAN bus with their IDs. Note that REV says a SPARK connected to a roboRIO locks out USB until CAN is unplugged and power is cycled, and the app shows "Robot Heartbeat Detected" while a robot controller sends its heartbeat (plus 0.25 seconds).

   > **Question for the owner**
   >
   > Does REV Hardware Client 2 work over USB while robot code runs on our robot, or does our robot controller trigger the USB lockout REV describes?

8. Deploy code (send it to the robot) once REVLib is available (on the 2026 robot, do this now): click the WPILib icon and choose **Deploy Robot Code**. Do not turn the robot off during a deploy, or it can corrupt files.

   **You should see:** "Build Successful" in the **Terminal** panel.

9. Unplug the USB cable, make sure everyone is clear, and warn everyone nearby before enabling.

10. Enable the robot and run only this mechanism slowly, with the software mentor watching.

    **You should see:** The mechanism runs the right way. If the motor spins backwards, fix it in code with `inverted`—never swap motor wires.

    > **Question for the owner**
    >
    > Does the software mentor need to watch the first run on the robot?

## Done when

- Firmware starts with `27` (2027 robot) or `26` (2026 robot).
- The controller has a unique CAN ID (`1` to `62`, matching `CANIds` in `Constants.java`), saved with **Persist Parameters**, and a label on the controller.
- The motor spun forward and backward on the bench with nothing on the shaft.
- The current limit (`20 A` or `50 A`) is in robot code, **Build Robot Code** shows "Build Successful", and code is deployed (when REVLib is available).
- On the robot (disabled), the light blinks slowly magenta or cyan, and a slow test moves only this mechanism in the right direction.

## If it doesn't work

### Fault lights

Two colors means the light changes between them. Same on both controllers unless noted.

| Light | Meaning and what to try |
| --- | --- |
| Blue and orange | No main power, or USB only. Normal while on USB alone. |
| Orange and magenta | Can't read the motor's sensor. SPARK MAX: check **ENCODER** cable. SPARK Flex: check the 4 docking screws. |
| Red and yellow | CAN problem. Check CAN wiring (yellow to yellow, green to green). |
| Orange and cyan | Possible short circuit or too much current. Trip main power off at once. |
| Orange and red (SPARK Flex) | Wrong firmware for this hardware. Run [Recover a controller](#recover-a-controller) and pick **SPARK Flex**. |
| Dark or dim, with USB in | Firmware update did not finish. Run [Recover a controller](#recover-a-controller). |

### Common problems

- **App does not show the controller.** Check internet (needed on first run for drivers), unplug and replug USB-C, flip the USB-C plug over, try a USB-A to USB-C cable, and close other apps using the controller (including the older REV Hardware Client). On Mac, make sure the app is in **Applications**.
- **App says read-only.** Click **Take Control**.
- **Windows says "No DFU Drivers Found".** Click **Install Drivers**, or go to **About** and click **Install DFU Drivers** (needs an administrator account).
- **App shows "Outdated REV Device".** Firmware is older than 26. Follow [Recover a controller](#recover-a-controller).
- **"CAN ID already in use for this device type".** Another connected controller has that ID (disconnected ones are not checked). SPARK MAX and SPARK Flex count as the same type. Pick another unused ID in `CANIds`.
- **Motor will not spin.** Check that the CAN ID is not `0` and was saved, main power is on (look for "No 12V Detected" in the app), the encoder cable is plugged in (SPARK MAX), and CAN is disconnected. If it was on a roboRIO, unplug CAN and cycle power off and on.
- **"Robot Heartbeat Detected".** A robot controller is sending its heartbeat, and running from the app can interfere with robot code. Unplug CAN and wait 0.25 seconds (or cycle power) before bench testing.
- **Driver Station warns about controller type.** Check code uses `SparkMax` for SPARK MAX and `SparkFlex` for SPARK Flex.
- **Motor turns the wrong way on the robot.** Fix it in code with `inverted`; do not swap motor wires.
- **Still stuck?** Ask the software mentor. Say which step you are on and what you see.
