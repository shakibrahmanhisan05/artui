# Manual screen-reader check (ENHANCE-ARTUI §6) — about 30 minutes

**Who:** Hisan, on his own phone. Claude cannot do this part: automated tests check the markup (roles, names, states),
but only a person can hear whether a real screen reader says the right thing at the right time.

**What you need:** one phone. Use TalkBack on Android, or VoiceOver on an iPhone. One of them is enough; both is better.
Headphones help. Each flow opens one live demo on the site in a plain page, with nothing else around it.

**Site:** `https://artui.shakibrahmanhisanpc.workers.dev` (after the domain is connected, `https://artui.tarunno.tech`
works the same way).

---

## Before you start (5 minutes)

### Set up a quick way to turn the screen reader off

Do this first. With the screen reader on, the phone needs different gestures, so you need a quick way to turn it off.

**Android (TalkBack)**
1. Open **Settings → Accessibility → TalkBack**.
2. Turn on **TalkBack shortcut**. Your phone may call it "Volume key shortcut".
3. From now on, **hold both volume keys for 3 seconds** to turn TalkBack on or off.

**iPhone (VoiceOver)**
1. Open **Settings → Accessibility → Accessibility Shortcut**.
2. Tick **VoiceOver**.
3. From now on, **press the side button three times quickly** to turn VoiceOver on or off.

### Gestures you'll use

| Action | TalkBack (Android) | VoiceOver (iPhone) |
|---|---|---|
| Next item | swipe right with 1 finger | swipe right with 1 finger |
| Previous item | swipe left | swipe left |
| Activate (press) the item you're on | double-tap anywhere | double-tap anywhere |
| Change a slider's value | swipe up or down (on some phones: volume keys) | swipe up or down |
| Scroll | swipe with 2 fingers | swipe with 3 fingers |
| Stop speech | tap with 2 fingers | tap with 2 fingers |

### Open each flow the same way
1. With the screen reader **off**, type the link from the flow into the phone's browser. Use Chrome on Android, Safari on iPhone.
2. Wait for the page to load. Then turn the screen reader **on**.
3. Touch the top of the page. Then swipe right, one item at a time, and listen.

Write **OK**, or what you heard, in the results table at the end. If something sounds wrong, write down exactly what it
said; that's enough for Claude to fix it.

---

## The 10 flows (about 2–3 minutes each)

### 1. Button and icon button
Links: `/frame/component?name=Button` and `/frame/component?name=IconButton`
- Each button is read with its words and the word **"button"**.
- An icon-only button is read by what it does (for example "Close" or "Settings"), **never** as "button" alone or as
  "unlabelled".
- A toggle button says whether it's on. TalkBack says "on/off" or "selected". VoiceOver says "selected", or reads it as a toggle.

### 2. Text field with an error
Link: `/frame/component?name=TextField`
- Reaching the field, you hear its **label**, then "edit box" or "text field", and any hint text.
- If the demo shows an error state, the **error message is read** when you reach the field, not only seen.
- Double-tap opens the keyboard; typing echoes the letters.

### 3. Combobox (search-and-pick list)
Link: `/frame/component?name=Combobox`
- The field is read as a **combo box**, or as an edit box with a pop-up, together with its label.
- When the list opens, you can swipe into the options. Each option is read, and the picked one is marked **"selected"**.
- After you pick, focus returns to the field, and the field now reads the chosen value.

### 4. Switch and slider
Links: `/frame/component?name=Switch` and `/frame/component?name=Slider`
- The switch is read as a **switch**, with **on** or **off**. Double-tap flips it, and the new state is spoken.
- The slider is read with its **label and value**, for example "Level, 40". Swiping up or down changes it, and the **new value is spoken** each time.

### 5. Tabs
Link: `/frame/component?name=Tabs`
- Each tab is read as **"tab, 1 of 3"** (or similar), and the open one as **"selected"**.
- Double-tap another tab: it becomes "selected" and its panel's text comes next when you swipe right.

### 6. Confirm dialog
Link: `/frame/component?name=ConfirmDialog`
- Double-tap the button that opens it. The reader **moves into the dialog** and reads its **title**, and usually the message too.
- Swiping right **stays inside the dialog**: you should not reach the page behind it.
- Cancel closes it, and the reader goes **back to the button that opened it**.

### 7. Drawer (side panel) and mobile navigation
Links: `/frame/component?name=Drawer` and `/frame/component?name=MobileNavigationDrawer`
- Opening it moves the reader **into the panel** and reads its title, for example "Navigation".
- The links inside are read as links, and the current page is marked **"current page"**. iPhone may say "current".
- The close button is read as **"Close"**, and closing returns you to the button you started from.

### 8. Dropdown menu
Link: `/frame/component?name=DropdownMenu`
- The trigger is read as a **button with a pop-up or menu**, and **collapsed or expanded**.
- Open, you hear **"menu"**, and each entry as a **menu item**. A disabled one is read as **"dimmed"** or **"disabled"**.
- Picking an item closes the menu, and you're back on the trigger.

### 9. Toast (pop-up notice)
Link: `/frame/component?name=Toast`
- Double-tap the button that shows a toast. The toast's text is **spoken by itself**, **without** moving you off the button.
- An error (danger) toast is spoken right away. A normal one may wait until the reader finishes its current sentence. Both are fine.

### 10. Data table
Link: `/frame/component?name=DataTable`
- The table is read as a **table** with its name (caption), and with how many rows and columns it has.
- Moving through cells reads the **column header** with each value (TalkBack: swipe right; VoiceOver: use the rotor's "Rows/Columns" if you know it, otherwise swipe right).
- A sortable column's header button says it **sorts**, and after a double-tap says **ascending** or **descending**.

---

## Results

Phone and reader (for example "Samsung A54, TalkBack 15" or "iPhone 13, iOS 18 VoiceOver"): ______________________

| # | Flow | Result (OK, or what it said) |
|---|---|---|
| 1 | Button, icon button | |
| 2 | Text field with an error | |
| 3 | Combobox | |
| 4 | Switch, slider | |
| 5 | Tabs | |
| 6 | Confirm dialog | |
| 7 | Drawer, mobile navigation | |
| 8 | Dropdown menu | |
| 9 | Toast | |
| 10 | Data table | |

When you're done, paste the filled table into the chat. Claude records it in `docs/COVERAGE.md` and fixes anything marked wrong.
