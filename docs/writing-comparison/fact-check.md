# Fact check of the drafts

Each draft was compared with the [fact sheet](fact-sheet.md) by a checker who wasn't told who wrote which. Choose on how the page reads: whichever draft wins, these points get fixed.

- If a draft uses its own working choice for an open topic and asks about it in the same place, it isn't listed.
- All three drafts ask about all 13 open topics.
- Links to other pages of this site were taken out of the drafts, so a missing link isn't listed.
- None of the drafts was tried on hardware.

## Draft A

**Not on the fact sheet**

- **Recover a SPARK if needed, step 9:** "wait for 'Update Completed'". The sheet gives that message only for a normal update. For recovery mode, it only says to wait for the install to finish.
- **Spin the motor both ways, step 11:** stopping the shaft with `0` between the two directions.

**Doesn't match the fact sheet**

- None found.

**Left out**

- **Front screws:** the 0.25 in limit for a SPARK Flex comes up only when it goes on the robot, not when the motor is bolted down for the first spin.
- **App warning:** that running a motor from the app can interfere with the robot program.
- **Why the limit matters:** REV's test, where a stuck NEO 550 failed in about 2 seconds at 80 A.

**Steps out of order or missing**

- **Choose a CAN ID:** a student replacing a controller isn't told which number to use. The draft asks the owner, then says to check with the software mentor.
- **Replacing with no spare motor:** the robot's motor has to come out before the first spin, but the steps to remove it come after.
- **Install the SPARK on the robot, step 3:** "disconnect it" doesn't mention the old controller's CAN wires, or its power wires at the PDH.
- **2027 robot:** it says to stop before the step that puts gears back on the shaft.
- **Test the mechanism:** no step connects the laptop to the robot before deploying, and none disables the robot at the end.

## Draft B

**Not on the fact sheet**

- **What you need:** "a spare of the same type", and "Label tape and a marker".
- **Take out the old controller; Wire the motor and power:** that the motor wires are thick, and that they come out "next to the letter" A, B or C.
- **Wire the motor and power:** the gap on a SPARK Flex is "small". The sheet gives no size.
- **Use recovery mode, step 7:** "The name depends on the app's version". The sheet only says REV's docs and app 1.6.0 use different names.
- **Set the current limit in code, steps 1 to 5:** some details about our code, such as "Name it for its job". The sheet leaves this open.
- **Put it on the robot, steps 16 to 19:** reading the limit in the app, to check that the code set it.
- **If it doesn't work:** recovery mode as the fix for the orange and red light. The sheet gives no fix.

**Doesn't match the fact sheet**

- **What you need:** "A Windows 11 computer". The sheet also allows 64-bit Windows 10.
- **Pick a CAN ID:** "Every controller on the robot needs its own CAN ID". The sheet says each device on one CAN bus does. The draft asks about two buses later in the section.

**Left out**

- **Arms and lifts:** the warning is only in a section that students adding a controller skip.
- **Second person:** someone else checks the wire colors on the table, but not again on the robot.
- **Front screws:** the 0.25 in limit is given for the table, but not for the robot.
- **App warning:** that running a motor from the app can interfere with the robot program.
- **Why the limit matters:** that a breaker can't replace it.

**Steps out of order or missing**

- **App setup:** it doesn't say the first run needs internet, what to do about "No DFU Drivers Found", or that recovery mode on a Mac needs the app in Applications.
- **Put it on the robot, steps 3 and 4:** if a spare motor was used, a SPARK Flex has to go on the robot's motor before it is put in place.

## Draft C

**Not on the fact sheet**

- **Dock and wire a SPARK Flex:** the gap is "small". The sheet gives no size.
- **Recover a controller, step 6:** "older REV docs". The sheet just says REV's docs.
- **Fault lights:** recovery mode as the fix for the orange and red light. The sheet gives no fix.

**Doesn't match the fact sheet**

- **Common problems, "Robot Heartbeat Detected":** it makes turning the power off and on a choice. The sheet says to do it if the controller was on a roboRIO. The draft gets this right under "Motor will not spin".

**Left out**

- **App warning:** that the app's lock isn't protection.

**Steps out of order or missing**

- **Replacing a controller:** there are no steps for taking out the old one. The arm and lift warning is only under Safety.
- **Before wiring:** USB is still plugged in, and no step says to unplug it.
- **Set the current limit in robot code, step 2:** a student adding a controller is told to check that its ID is in `CANIds`, but never to add it.
- **Install and test on the robot, step 3:** if a spare motor was used, no step puts a SPARK Flex on the robot's motor first.
- **2027 robot:** deploying waits for REVLib, but the steps after it still say to enable the robot.
- **Install and test on the robot:** no step connects the laptop before deploying, checks that the robot is disabled at power on, or disables it at the end.
