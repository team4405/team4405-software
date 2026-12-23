# Fact sheet: New motor controller

Facts for a page about setting up a new motor controller. Sources were opened and read on December 23, 2026. Nothing here was tried on hardware.

Everything is in note form on purpose. The wording, sections, order of steps and tone are up to the writer.

## Rules for the writer

- Use only this sheet, the [page template](../page-template.mdx) and the [author guide](../author-guide.md). Add no facts from anywhere else.
- Kind of page: procedure. Title: `New motor controller`. Status owner: `Software mentor`. Every section: `not yet tested`.
- Written for the 2027 robot, with short notes for the 2026 robot.
- Ask about each topic under [Open topics](#open-topics) on the page, in your own words, where it comes up. Use a "Question for the owner" note, as the author guide shows.
- `pnpm check` must pass. It fails if one of the six main headings is missing, renamed or moved, if another `##` heading is added, if anything comes between `## Steps` and the first section, or if the sections don't match the list at the top of the page.
- Show no real CAN ID, robot value, robot code or name.

**Source marks.** "Owner" means confirmed by the owner. "App" means read in the program files of [REV Hardware Client 2, version 1.6.0][app], not seen on screen with a controller connected. "Our choice" means nobody has confirmed it yet, and it is also an open topic.

## The job

| Fact | Source |
| --- | --- |
| Covers adding or replacing a SPARK MAX or SPARK Flex | Owner |
| Three settings: CAN ID, firmware, current limit | Owner |
| CAN ID and firmware: set in REV Hardware Client | Owner |
| Current limit: set in our robot code | Owner |
| First spin: nothing attached to the motor shaft | Owner |

### What has to come before what

| Constraint | Why | Source |
| --- | --- | --- |
| Firmware before CAN ID | Recovery mode erases the CAN ID | [REV][recovery]. Our choice, because REV doesn't say if an update works at ID 0 |
| CAN ID before other settings, and before the first spin | Other settings can't be changed, and the motor won't run, at ID 0 | [REV][run] |
| First spin before CAN is connected | REV: keep the CAN cable disconnected for the whole test | [REV][run] |

Everything else can go in any order that works.

## Tools and parts

| Fact | Source |
| --- | --- |
| REV Hardware Client 2; newest is 1.6.0, December 18, 2026 | [REV][app] |
| Windows 11 or 10, 64-bit; or macOS 15 or later, Apple silicon or Intel | [REV][app], [REV][rhc2] |
| Data-capable USB-C cable, not charge-only | [REV][recovery] |
| Power for the test: 12 V battery, 120 A main breaker, Power Distribution Hub (PDH) with a breaker for the controller. REV's guide starts with these already wired to each other | [REV][flex-wiring] |
| Main breaker off: the lights on the controllers go off too, unless USB is plugged in | From [WPILib][wpi-hardware]: this breaker is the robot's main power switch |
| Breaker for one motor controller: 40 A in WPILib's wiring guide; up to 40 A, one controller per breaker, in the 2026 game manual (R621) | [WPILib][wpi-wiring], [Manual][manual] |
| SPARK Flex on a NEO Vortex: the 4 M3 x 25 mm screws that come with it, and a 2.5 mm hex key | [REV][docking] |
| Recovery mode: straightened paper clip or SIM card tool | [REV][recovery] |
| Something to clamp or bolt the motor to | [REV][flex-wiring] |
| Wire stripper, if the ends of the power wires aren't bare | [REV][pdh], [WPILib][wpi-wiring] |
| Safety glasses, long hair tied back (event rule E101) | [Manual][manual] |
| Robot project, open in the VS Code that comes with WPILib | [WPILib][wpi-deploy] |
| Motor for the first spin: out of the mechanism, or a different motor that spins freely | Owner, [REV][max-trouble] |

## Safety

| Fact | Source |
| --- | --- |
| All wiring with power disconnected | [REV, MAX][max-power], [REV, Flex][flex-wiring], [REV, PDH][pdh] |
| Motor can jump off the table when it spins up. Secure it first | [REV][flex-wiring] |
| FRC motors quickly hurt people and break things. Tell everyone nearby before running one | [REV][run] |
| Nothing on the shaft for the first spin | Owner |
| Reversing V+ and V-, or swapping motor and power wires, permanently damages a SPARK MAX | [REV][max-power] |
| Have someone who didn't do the wiring check the colors before the battery goes in | [WPILib][wpi-wiring] |
| Clicking or smoke after power on: power off at once | [WPILib][wpi-wiring] |
| Never run a SPARK Flex without all its docking screws: can damage it | [REV][docking] |
| Screws into the front face of a SPARK Flex: no more than 0.25 in deep, or it is permanently damaged | [REV][flex-wiring] |
| Running a brushless motor in brushed mode permanently damages the motor | [REV][max-basic] |
| A motor that holds up an arm or a lift: that part could drop when the power goes off or the motor comes out. Lower it all the way, or hold it up with something solid | Our choice, open topic |
| Robot on blocks, wheels off the ground, before power on | [WPILib][wpi-wiring] |

## Getting the app

| Fact | Source |
| --- | --- |
| Download page: <https://rhc2.revrobotics.com/download/download.html> | [REV][app] |
| Windows: button **Download for Windows**, then run the installer | [REV][app] |
| Mac: **Download for Apple silicon** or **Download for Intel**. Chip type is in the Apple menu, **About This Mac** | [REV][app] |
| Mac: unzip, drag the app into Applications. Outside Applications, it can't see a controller in recovery mode | [REV][app], [REV][trouble] |
| Linux: official page is REV's [overview and installation page][rhc2]. Needs Ubuntu 24.04, Debian 12 or newer. Files are on the download page | [REV][rhc2], [REV][app] |
| First run needs internet, to download drivers | [REV][rhc2], [REV][trouble] |
| Different app from the older REV Hardware Client. Both can be installed; don't have both open | [REV][trouble] |
| Needed for REVLib 2026 or newer | [REV][rhc1-max] |
| Opens on the **Hardware** tab. With nothing plugged in: "No Hardware Detected". With a controller: "Connected Devices" | [REV][nav] |
| Clicking a SPARK opens a panel: **CAN ID** box at the top, then tabs **Summary**, **Configuration**, **Utilities**, **Update** | [REV][run], app |
| If the app says it is read-only: **Take Control** button | App |
| Windows, message "No DFU Drivers Found": **Install Drivers**. Same job later: **About** tab, **Install DFU Drivers**. Needs an administrator account | App |

## CAN ID

| Fact | Source |
| --- | --- |
| CAN: a yellow and green pair of wires that carries messages between devices. Devices on the same wires are on one bus | [WPILib][wpi-glossary], [WPILib][wpi-can], [REV][flex-control] |
| Systemcore has more than one CAN bus | [WPILib][systemcore-readme] |
| New SPARK MAX and SPARK Flex: ID 0, meaning not set up | [REV, MAX][max-interfaces], [REV, Flex][flex-interfaces] |
| Usable IDs: 1 to 62 | [REV, MAX][max-interfaces], [REV, Flex][flex-interfaces], app |
| Sources disagree on the top number. REV's *Make it Spin!* guide says 1 to 63. REV's control interface pages say 62, and the app refuses 63. WPILib says 63 may be reserved. 62 is safe | [REV][run], [WPILib][wpi-addressing], app |
| Each device on a CAN bus needs its own ID | [REV][run] |
| The app counts SPARK MAX and SPARK Flex as the same kind of device: a MAX and a Flex can't share an ID | App |
| Robot code finds a controller by its ID, not by where it is plugged in | [REV][configuring] |
| Team rule: pick an ID not used in `CANIds` in `Constants.java`, then label the controller | Owner |
| Replacement: the old controller's ID | Our choice, open topic |
| With CAN connected, the app can change other controllers on the bus through the USB one. With CAN disconnected, only the one on USB | [REV][trouble] |
| Showing which controller is selected: light icon beside the **CAN ID** box ("Identify device"). Controller's light flashes white and magenta for 3 seconds | App, [REV, MAX][max-led], [REV, Flex][flex-led] |
| To set: type the number in the **CAN ID** box, press Enter. Message: "CAN ID updated successfully" | App |
| Until saved: "Unsaved changes" tag; lost at power off | App, [REV][run] |
| To save: round orange button with a disk icon, bottom right. REV calls it *Persist Parameters*. Message: "Parameters persisted successfully" | [REV][run], app |
| A saved ID survives a power cycle. So does a saved current limit | [REV][run] |
| Message "CAN ID already in use for this device type": conflict with a controller connected at that moment. Controllers not connected aren't checked | App |
| Undoing a CAN ID change: set the earlier ID and save. The app's **Undo** leaves the CAN ID out | App |

## Firmware

| Fact | Source |
| --- | --- |
| 2027 robot: a version that starts with 27. Newest is 27.0.1 for both controllers | [MAX][fw-max27], [Flex][fw-flex27] |
| 2026 robot: a version that starts with 26. Newest is 26.1.5 for SPARK MAX, 26.1.6 for SPARK Flex. Not the one marked "(Latest)" | [MAX][fw-max26], [Flex][fw-flex26] |
| Why the year matters: version 27 removes settings that 2026 robot code can use | [MAX 27.0.0][fw-max270], [REVLib notes][revlib-log] |
| Normal update keeps the settings, including the CAN ID | [REV][max-params] |
| Installed version: **Summary** tab, **Firmware** | [REV][nav] |
| To update: **Update** tab, **Firmware Version** menu, pick the version, then **Download & Install** (**Install** if already downloaded; **Re-install** if it's the version already there) | [REV][nav], app |
| During: "Updating..." and a progress bar. After: "Update Completed" | App |
| Don't unplug during an update. If interrupted: light dark or dim, controller doesn't work, use recovery mode | [REV][recovery] |
| App works only with firmware 26 or newer. Older shows as "Outdated REV Device" and needs recovery mode. Can happen with a brand new controller | [REV][rhc2], [REV][log] |

### Recovery mode

| Fact | Source |
| --- | --- |
| Erases all settings, including the CAN ID | [REV][recovery] |
| 1. Everything unplugged from the controller: main power and USB | [REV][recovery] |
| Mode button: in a small hole marked MODE. SPARK MAX: on top, near the black power wire. SPARK Flex: beside the USB port | Pictures: [REV, MAX][max-overview], [REV, Flex][flex-gs] |
| 2. Hold down the Mode button with the paper clip. Soft click. Gentle pressure; nothing sharp, no pencil | [REV][recovery], [REV][mode], [REV][max-modes] |
| 3. Still holding, plug in USB. Light stays off: expected | [REV][recovery] |
| 4. Wait a few seconds, until the computer makes a sound or the app shows the device. Let go | [REV][recovery] |
| 5. App: select the device. REV's docs show "DFU Device Bootloader"; app 1.6.0 names it "Recovery Device" | [REV][recovery], app |
| 6. **Device Type**: **SPARK Max** or **SPARK Flex**. Wrong choice can install the wrong firmware | [REV][recovery] |
| 7. **Firmware Version**: newest is already selected. Same year rule as above | [REV][recovery] |
| 8. Install, and wait for it to finish | [REV][recovery] |
| 9. Unplug USB, plug it back in. Select the controller. **Summary** tab, **Faults and Warnings**, **Clear** | [REV][recovery], [REV][nav] |
| Mac: works only if the app is in Applications | [REV][trouble] |

## Wiring

| Fact | Source |
| --- | --- |
| USB alone powers the controller enough to change settings, not enough to spin a motor | [MAX][max-control], [Flex][flex-control] |
| CAN stays disconnected until the first spin is done | [REV][run], [REV][max-wiring] |
| Power wires are built into both controllers and can't be replaced. Don't cut them too short | [REV, MAX][max-wiring], [REV, Flex][flex-wiring] |
| Connectors: REV recommends them on power and motor wires. Anderson Powerpole is common. How to crimp one: REV's [Powerpole page][powerpole] | [REV, MAX][max-wiring], [REV, Flex][flex-wiring] |
| PDH motor terminals: strip about 0.5 in (12 mm), lift the lever, push the bare wire in, push the lever down, tug the wire. No loose strands outside | [REV][pdh] |
| Taking a wire out of the PDH: lift the lever, which lets go of the wire, then pull the wire out | [REV][pdh] |
| PDH breaker: pushed all the way in, not loose | [REV][pdh] |

**SPARK MAX**

| Fact | Source |
| --- | --- |
| Motor wires to a NEO or NEO 550: red to A (red), black to B (black), white to C (white). Wrong order: won't spin, can be damaged | [REV][max-wiring], [REV][max-power] |
| Motor's small encoder cable to the port marked ENCODER. Motor won't spin without it. Encoder: sensor that reports the motor's rotation | [REV][max-wiring], [REV][max-encoders] |
| Power: V+ (red) to red on the PDH, V- (black) to black | [REV][max-wiring] |

**SPARK Flex**

| Fact | Source |
| --- | --- |
| Docks straight onto a NEO Vortex, in place of motor wires and an encoder cable | [REV][docking] |
| Mounts by the controller's face, so the motor and controller come off a mechanism as one piece | [REV][flex-wiring] |
| Docking, power disconnected: align the round metal contacts ("bullets"); bodies meet when pressed. A gap opposite the bullets is normal | [REV][docking] |
| Undocking, power disconnected: all four screws out; gentle pull, kept straight | [REV][docking] |
| Docking screws: 4, 2.5 mm hex key, evenly, crisscross. 1.3 Nm if there is a torque wrench | [REV][docking] |
| Power: + (red) to red on the PDH, - (black) to black | [REV][flex-wiring] |
| A NEO or NEO 550 on a SPARK Flex needs a SPARK Flex Dock. No facts for that here | [REV][dock] |

## First spin

| Fact | Source |
| --- | --- |
| 120 A main breaker is the robot's main power switch. Off: press the red trip button; the lever comes out. On: push the lever back in | [WPILib][wpi-hardware], [Datasheet][breaker], [WPILib][wpi-wiring] |
| Limit for the first spin: factory setting is 80 A. REV's guide sets a limit before it runs the motor | [REV][run] |
| Where: **Configuration** tab, **Current Limits**, **Smart Current Stall Limit**. Type a number, press Enter. Message: "Set Smart Current Stall Limit to 20". Save it like the CAN ID | [REV][run], app |
| 20 A for the first spin | Our choice: our limit for light loads. Temporary, because our code sets its own |
| Healthy light after power on: slow blink, magenta (coast) or cyan (brake) | [MAX][max-led], [Flex][flex-led] |
| Slow blink yellow or blue: brushed mode. Don't run it | [MAX][max-led], [Flex][flex-led] |
| **Configuration** tab, **Basic**, **Motor Type** must be `BRUSHLESS`. It is by default. If changed, save it like the CAN ID. Can be checked on USB power, once the CAN ID is set | [REV][max-basic], [REV][run] |
| Run controls: **Utilities** tab, **Run** | App |
| **Control Type**: **Duty Cycle** (default), which sets the share of full power. **Setpoint**: -1 to 1, where 1 is full power, 0 is stopped, negative is reverse | App, [REV][run] |
| The app remembers the last setpoint for a controller, so check it says 0 | App |
| **Run Motor** at setpoint 0: light goes solid, motor doesn't turn. Button becomes **Stop Motor** | [REV][run], app |
| Setpoint 0.1, Enter: light blinks green, motor turns | [REV][run], app. The number 0.1 is our choice, open topic |
| Setpoint -0.1, Enter: light blinks red, motor turns the other way | [REV][run], app. Same topic |
| Stop: **Stop Motor**, or the space bar | App |
| After the first spin, power off: controller off the test PDH, off the spare motor if one was used, and gears or couplers back on the shaft of the robot's motor | Our choice |
| REV: the app won't run a motor while a roboRIO is connected. If one was: CAN off, then a power cycle. REV says this only of the roboRIO | [REV][run] |
| Not protection. The lock holds only while a robot controller sends its heartbeat signal, plus 0.25 seconds. The app then shows "Robot Heartbeat Detected" and warns that running the motor from the app can interfere with the robot program | App |

## Current limit

| Fact | Source |
| --- | --- |
| Team rule: 20 A for NEO 550s and light loads. 50 A for drive, shooter and magazine | Owner |
| Magazine: the part that holds game pieces | Our choice of words, open topic |
| REVLib: REV's code library for its devices | [REV][revlib-install] |
| Our code resets the controller's settings when it starts, so a limit set only in REV Hardware Client won't last | Owner, [REV][revlib-reset] |
| After a reset, a limit missing from the code goes back to 80 A | [REV][revlib-reset], [REV][run] |
| The reset doesn't change the CAN ID | [REV][revlib-reset] |
| Why it matters: in REV's test of a NEO 550 that couldn't turn, 20 A survived 220 seconds; 80 A failed in about 2 seconds | [REV][locked] |
| A breaker doesn't replace the limit. It trips on heat, after a time, to prevent electrical fires. The limit is what protects the motor | [REV][run] |
| Code that sets it, from REVLib, not from our robot: `config.smartCurrentLimit(50);`. The number is in amps | [REV][revlib-api] |
| `SparkMax` in code for a SPARK MAX, `SparkFlex` for a SPARK Flex. Wrong one: warning in the Driver Station | [REV][max-vs-flex] |
| Build: WPILib icon at the top right of VS Code, **Build Robot Code**. Good result: "Build Successful", in the **Terminal** panel at the bottom of the window | [WPILib][wpi-deploy] |
| A new controller has no code yet, so there is no existing line to edit. How we add one | Our choice, open topic |
| Not possible yet on the 2027 robot: REVLib has no release for WPILib 2027.1 beta | [WPILib][systemcore] |

## On the robot

| Fact | Source |
| --- | --- |
| Main breaker off and battery unplugged before touching wiring | [REV][pdh] |
| CAN wires: yellow to yellow, green to green, all along the bus. A swap can break communication for the whole bus | [REV][flex-control] |
| SPARK MAX: CAN port is on the end with the power wires, like the USB port. SPARK Flex: two built-in connectors, one with pins and one with sockets; REV includes clips to hold each joint | [MAX][max-control], [Flex][flex-control] |
| Deploy: send the code to the robot. WPILib icon, **Deploy Robot Code**. Shows "Build Successful" too. Turning the robot off during a deploy can corrupt its files | [WPILib][wpi-deploy] |
| Robot on and disabled: light blinks slowly, magenta or cyan | [MAX][max-led], [Flex][flex-led] |
| Laptop plugged into one SPARK by USB can show the other SPARKs on its CAN bus, each with its ID | [REV][trouble], app |
| REV also says a SPARK that has been connected to a roboRIO locks out USB until CAN is unplugged and power is turned off and on | [REV][max-trouble] |
| First run on the robot: only this mechanism, slowly, with the software mentor watching | Our choice, open topic |
| Before enabling: USB cable out, everyone clear and told | Our choice, from REV's [warning][run] about running any motor |
| Motor turns the wrong way: fix it in code (`inverted`), not by swapping motor wires | [REV][revlib-api], [REV][max-power] |

## Fault lights

Same on both controllers unless it says otherwise. Two colors means it changes between them.

| Light | Meaning | Source |
| --- | --- | --- |
| Blue and orange | No main power, or only USB. Normal while on USB | [MAX][max-led], [Flex][flex-led] |
| Orange and magenta | Can't read the motor's sensor. MAX: check the encoder cable. Flex: check the docking screws | [MAX][max-led], [Flex][flex-led], [REV][run] |
| Red and yellow | CAN problem. Check CAN wiring | [MAX][max-led], [Flex][flex-led] |
| Orange and cyan | Possible short circuit or too much current. Power off | [MAX][max-led], [Flex][flex-led] |
| Orange and red (Flex) | Firmware isn't made for this hardware | [Flex][flex-led] |
| Dark or dim, with USB in | Firmware update didn't finish. Recovery mode | [REV][recovery] |

| Problem | Try | Source |
| --- | --- | --- |
| App doesn't show the controller | Check internet; unplug and replug; turn the USB-C plug over; a USB-A to USB-C cable; close other apps that use the controller | [REV][trouble] |
| Motor won't spin | ID still 0 or not saved; main power off ("No 12V Detected" in the app); encoder cable; CAN connected | [REV][run], [REV][max-wiring], app |

## Open topics

Nobody has confirmed these yet.

- Replacements: reusing the old controller's CAN ID
- Labels: what we make them with
- Arms and lifts: how we hold one up while its motor is out
- CAN buses on Systemcore: whether `CANIds` will record the bus, and whether two buses can share an ID
- Bench power: what we use, and the breaker size
- Connectors: which type, on motor and power wires
- Normal firmware update while the CAN ID is still 0
- First spin: 0.1 as the setpoint. A NEO 550's free speed is [11,000 RPM][neo550], so 0.1 could be about 1,100 RPM
- Our code: where each limit is set, and how a new controller is added
- NEO Vortex: 50 A, or the 80 A that [REV suggests][flex-spin]
- "Light load" and "magazine": what they mean on our robots
- REV Hardware Client 2 over USB while robot code runs. REV describes a lockout
- First run on the robot: whether the software mentor watches

[app]: https://rhc2.revrobotics.com/download/download.html
[rhc2]: https://docs.revrobotics.com/rev-hardware-client-2/rhc2/overview
[nav]: https://docs.revrobotics.com/rev-hardware-client-2/rhc2/navigation
[trouble]: https://docs.revrobotics.com/rev-hardware-client-2/rhc2/troubleshooting
[recovery]: https://docs.revrobotics.com/rev-hardware-client-2/rhc2/recovery
[log]: https://docs.revrobotics.com/rev-hardware-client-2/rhc2/overview/changelog
[run]: https://docs.revrobotics.com/rev-hardware-client-2/guides/run-motor
[rhc1-max]: https://docs.revrobotics.com/rev-hardware-client/ion/spark-max
[max-interfaces]: https://docs.revrobotics.com/brushless/spark-max/control-interfaces
[max-control]: https://docs.revrobotics.com/brushless/spark-max/specs/control-connections
[max-power]: https://docs.revrobotics.com/brushless/spark-max/specs/power-and-motor-connections
[max-wiring]: https://docs.revrobotics.com/brushless/spark-max/gs/wiring
[max-overview]: https://docs.revrobotics.com/brushless/spark-max/overview
[max-encoders]: https://docs.revrobotics.com/brushless/spark-max/encoders
[max-basic]: https://docs.revrobotics.com/brushless/spark-max/gs/basic-config
[max-modes]: https://docs.revrobotics.com/brushless/spark-max/operating-modes
[max-led]: https://docs.revrobotics.com/brushless/spark-max/status-led
[max-params]: https://docs.revrobotics.com/brushless/spark-max/parameters
[max-trouble]: https://docs.revrobotics.com/brushless/spark-max/troubleshooting
[flex-interfaces]: https://docs.revrobotics.com/brushless/spark-flex/spark-flex-feature-description/control-interfaces
[flex-control]: https://docs.revrobotics.com/brushless/spark-flex/spark-flex-feature-description/control-connections
[flex-wiring]: https://docs.revrobotics.com/brushless/spark-flex/gs/wiring
[flex-spin]: https://docs.revrobotics.com/brushless/spark-flex/gs/make-it-spin
[flex-gs]: https://docs.revrobotics.com/brushless/spark-flex/gs
[flex-led]: https://docs.revrobotics.com/brushless/spark-flex/status-led
[mode]: https://docs.revrobotics.com/brushless/spark-flex/spark-flex-feature-description/mode-button
[dock]: https://docs.revrobotics.com/brushless/spark-flex/overview/dock
[docking]: https://docs.revrobotics.com/brushless/neo/vortex/docking-flex
[neo550]: https://docs.revrobotics.com/brushless/neo/550
[locked]: https://docs.revrobotics.com/brushless/neo/locked-rotor-testing
[powerpole]: https://docs.revrobotics.com/brushless/tips/anderson-connectors
[pdh]: https://docs.revrobotics.com/ion-control/pdh/gs/wiring
[fw-max27]: https://github.com/REVrobotics/REV-Software-Binaries/releases/tag/sm-27.0.1
[fw-max270]: https://github.com/REVrobotics/REV-Software-Binaries/releases/tag/sm-27.0.0
[fw-flex27]: https://github.com/REVrobotics/REV-Software-Binaries/releases/tag/sf-27.0.1
[fw-max26]: https://github.com/REVrobotics/REV-Software-Binaries/releases/tag/sm-26.1.5
[fw-flex26]: https://github.com/REVrobotics/REV-Software-Binaries/releases/tag/sf-26.1.6
[revlib-install]: https://docs.revrobotics.com/revlib/install
[revlib-log]: https://docs.revrobotics.com/revlib/install/changelog
[revlib-reset]: https://codedocs.revrobotics.com/java/com/revrobotics/spark/sparkbase
[configuring]: https://docs.revrobotics.com/revlib/spark/configuring-a-spark
[max-vs-flex]: https://docs.revrobotics.com/revlib/spark/max-vs-flex
[revlib-api]: https://codedocs.revrobotics.com/java/com/revrobotics/spark/config/sparkbaseconfig
[systemcore]: https://github.com/wpilibsuite/SystemcoreTesting#third-party-library-compatibility-by-wpilib-version
[systemcore-readme]: https://github.com/wpilibsuite/SystemcoreTesting
[wpi-glossary]: https://docs.wpilib.org/en/latest/docs/software/frc-glossary.html
[wpi-can]: https://docs.wpilib.org/en/2026/docs/hardware/hardware-basics/can-wiring-basics.html
[wpi-addressing]: https://docs.wpilib.org/en/latest/docs/software/can-devices/can-addressing.html
[wpi-hardware]: https://docs.wpilib.org/en/2026/docs/controls-overviews/control-system-hardware.html
[breaker]: https://www.chiefdelphi.com/uploads/default/original/3X/9/0/9069a1adbf4739455106b3f083f1a67a69c2247a.pdf
[wpi-wiring]: https://docs.wpilib.org/en/2026/docs/zero-to-robot/step-1/intro-to-frc-robot-wiring.html
[wpi-deploy]: https://docs.wpilib.org/en/latest/docs/software/vscode-overview/deploying-robot-code.html
[manual]: https://firstfrc.blob.core.windows.net/frc2026/Manual/2026GameManual.pdf
