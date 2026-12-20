# Bop user manual

This manual explains how to use Bop once it is set up: flashed, connected to
WiFi, and linked to Spotify. To set Bop up, read [INSTALL.md](../INSTALL.md).
When something goes wrong, read [TROUBLESHOOTING.md](TROUBLESHOOTING.md).

The first part is for everyone who plays music with Bop, children included.
The second part is for the parents who look after it.

## What Bop is

Bop is a remote control for Spotify. A child picks music from pictures,
with no reading needed, and Bop tells a Spotify speaker, phone, or tablet
what to play.

Bop plays no sound itself. A device that can play Spotify must be switched
on and logged in to the same Spotify account, for example a smart speaker,
a phone, or a tablet. When no device is playing yet, Bop uses the first one
Spotify can reach.

## Turning Bop on and off

- **Turn on:** press the power button (PWR) on the board. Bop starts on
  the picture grid after a few seconds.
- **Turn off:** Bop turns itself off when nobody uses it. On battery, it
  switches off after 15 minutes without a touch, without being picked up, and
  without music playing. On the charger, it waits 90 minutes. Press the power
  button to start it again. The battery keeps charging while Bop is off.

While music plays, Bop stays on even when nobody touches it. Only the screen
goes dark, as [the screen](#the-screen-goes-dim-and-dark) explains.

## Choosing music: the picture grid

Bop starts on a grid of four pictures per page.

- **Round pictures** are artists. A tap opens that artist's albums.
- **The albums tile**, which shows four small covers, opens the saved albums.
- **Square covers** are albums. A tap plays the album.

| On the grid | What happens |
| --- | --- |
| Tap a round artist picture | Shows that artist's albums |
| Tap the albums tile (four small covers) | Shows the saved albums |
| Tap a square album cover | Plays the album, from where it stopped last time |
| Hold an album cover for 2 seconds, then let go | Plays the album from the beginning |
| Tap the cover of the album that is playing | Pauses it, or plays it again |
| Swipe left or right | Shows the next or the previous page |
| Tap the arrow button, bottom left | Goes back to the first page |
| Swipe right on the first page of an artist or of the albums | Goes back to the first page |
| Tap the green note button, bottom right | Goes back to the album that plays |

The dots at the bottom show which page you are on. An artist with many
albums shows a bar instead of dots.

The cover of the album that is playing shows a round mark: a pause sign while
it plays, a play sign while it is paused.

### Albums go on where they stopped

Stories and audio plays often run over many tracks. When a child taps an
album that was played before, Bop goes on at the place where it stopped,
a few seconds earlier so the sentence makes sense again. Bop remembers this
for the last 16 albums, also after it was switched off. When a track was
almost over, Bop starts with the next one.

**To start an album from the beginning**, hold a finger still on its cover.
After 2 seconds a green round arrow appears on the cover. Let go, and the
album starts from its first track. A finger that slides off the cover
cancels this.

When the saved place no longer exists, for example because the album ended,
Bop plays the album from the beginning.

Albums always play in order, never shuffled.

## The now-playing screen

After an album starts, Bop shows its cover, the title, the artist, and the
time played. When the album ends, Bop goes back to the grid by itself.

| On the now-playing screen | What happens |
| --- | --- |
| Short tap | Pause or play |
| Swipe right | Next track |
| Swipe left | Previous track |
| Drag up | Louder |
| Drag down | Quieter |
| Tap the button with four squares | Back to the picture grid |
| Long press | Shows a QR code that opens the track in Spotify |

Tap the QR code screen to go back to the track.

While you drag, Bop shows the new volume in percent. When the parents set a
volume limit, the drag stops there.

## The screen goes dim and dark

The AMOLED screen would wear out if it showed the same picture for a long
time, so Bop protects it:

- After **30 seconds** without a touch, a dim clock drifts over a black
  screen. This also happens while music plays.
- After **2 minutes**, the screen goes dark. The music keeps playing.
- **A touch, or picking up or tilting Bop**, wakes the screen. That first
  touch only wakes it and does nothing else, so a child cannot start or stop
  music by accident in the dark.

The picture turns with the board. Hold Bop upside down or sideways, and the
grid and the player turn so they stay upright. A board that lies flat keeps
its picture as it was.

## Signs on the screen

| Sign | Meaning |
| --- | --- |
| `Connecting to WiFi...` at the top | Bop has no WiFi. The grid still works, but no music can start. |
| A big **WAIT** on a cover | That cover was tapped without WiFi. Tap it again when the WiFi is back. |
| A crossed-out speaker | No Spotify device is switched on. Switch on the speaker, phone, or tablet. |
| A warning triangle | Spotify did not accept the tap. Wait a moment and try again. |
| A battery with a percentage, top left | Bop runs on battery or is charging. The number turns red at 15 percent or less. |
| A green round arrow on a cover | Let go now to start this album from the beginning. |
| A drifting clock | The screen saver. Touch the screen to wake it. |

## For parents

### Choosing what the children see

You fill the grid in the Spotify app, not on Bop:

- **Follow an artist** in Spotify, and it appears on Bop as a round picture
  with all its regular albums. Singles and compilations stay hidden, so every
  episode of an audio drama series shows up, and nothing else.
- **Save an album** in Spotify, and it appears behind the albums tile.
- To remove something, unfollow the artist or remove the album in Spotify.

Bop reads the library again every three hours, and when the grid opens,
at most every half hour. It checks each artist's albums once a week.
To see a change at once, turn Bop off and on again.

Bop shows up to 48 artists and 144 entries in all, and up to 200 albums of
one artist.

New pictures take a moment the first time they show. While the screen is
dark, Bop downloads the pictures of the whole library and of every followed
artist's albums in the background, so later every page shows at once. Its
own memory holds about 100 pictures. With a microSD card in Bop, there is
room for all of them.

Bop shows the whole library of its Spotify account. To keep your own music
off the grid, give Bop a separate Spotify account for the children.

### Controlling music from your phone

Bop is a remote, so your own Spotify app still controls the same music. On
your phone you can pause, skip, or turn the volume down while a child
listens with Bop. You need to be logged in to the same Spotify account.

### Volume limit

Bop can keep the volume below a limit you choose. The volume drag on Bop
stops at the limit. When someone turns the speaker up past it, with the
speaker's own buttons or in another Spotify app, Bop turns it back down
within about half a minute.

The limit is set when the firmware is built. Add a line like this to
`firmware/sdkconfig.local.defaults`, with the percentage you want between
10 and 100:

```
CONFIG_BOP_MAX_VOLUME=60
```

Then delete `firmware/sdkconfig` and run `mise run flash`. The value 100
means no limit, which is the default. The right value depends on the
speaker, so try a few.

### Turning off when nobody uses it

Bop turns itself off after 15 minutes without use on battery, and after
90 minutes on the charger. Plugging the charger in or out counts as use, so
Bop never switches off right after you take it off the charger. To change the
times, add lines to `firmware/sdkconfig.local.defaults`, then delete
`firmware/sdkconfig` and run `mise run flash`:

```
CONFIG_BOP_POWER_OFF_MINUTES=30
CONFIG_BOP_POWER_OFF_USB_MINUTES=120
```

The value 0 keeps Bop on: on battery until the battery is empty, on the
charger for good.

### Battery and charging

Charge Bop through its USB port. The battery badge in the top-left corner
shows the charge while Bop runs on battery or charges. On a charger with a
full battery, the badge hides.

### The status screen

The status screen shows how Bop is doing. To open it, hold a finger on the
top-left corner of the screen for 5 seconds. A child rarely does that by
chance. On the grid, the green round arrow appears on the top-left cover
after 2 seconds. Keep holding: when the status screen opens, the album does
not start.

It shows the WiFi state, the network name, the signal, the WiFi channel and
country, how often the WiFi dropped, how long Bop has been running, the free
memory, and the firmware version. Tap **Close** to leave it. The status
screen also closes when the screen saver starts.

### Moving to another WiFi network

When Bop cannot reach its WiFi network for 5 minutes, because the network is
gone or the password changed, it restarts into the WiFi setup by itself.
To start the WiFi setup yourself, open the status screen and hold the
**Hold for WiFi setup** button.

In the WiFi setup, Bop shows a QR code. Scan it with your phone, join the
Bop setup network, and pick your WiFi network in the page that opens. Bop
checks the password, saves it, and restarts. Your Spotify login stays.

When no phone joins the setup for 10 minutes, Bop restarts and tries the
old network again. So after a router was only switched off, Bop finds it
again without help.

### When Spotify says "slow down"

Spotify limits how many requests an app may send. When Bop reaches that
limit, taps show the warning triangle for a while, usually a minute or two,
and then work again. Music that already plays keeps playing.

### Giving Bop away

Before you give away, sell, or throw away Bop, run `mise run deprovision`.
It removes the WiFi password and the Spotify login from the board. When Bop
has a microSD card, remove it too, or delete its `bop` folder: the log on the
card names the tracks that played. [README.md](../README.md#security) has
the details.

## Quick help

| Problem | What to try |
| --- | --- |
| Nothing plays after a tap, and a crossed-out speaker shows | Switch on a Spotify speaker, phone, or tablet, and open Spotify on it once. |
| `Connecting to WiFi...` stays at the top | Check the router. After 5 minutes Bop opens the WiFi setup by itself. |
| An album starts in the middle | That is where it stopped last time. Hold the cover for 2 seconds to start from the beginning. |
| The music is too quiet and Bop will not go louder | The volume limit is reached. Change `CONFIG_BOP_MAX_VOLUME`, or turn up the speaker's own volume if it has one. |
| A new album or artist is missing | Wait up to three hours, or turn Bop off and on again. |
| The screen is dark | Touch it, or pick Bop up. If nothing happens, Bop is off: press the power button. |
| Bop turns off too soon | Change `CONFIG_BOP_POWER_OFF_MINUTES` for battery, or `CONFIG_BOP_POWER_OFF_USB_MINUTES` for the charger. |

For more, read [TROUBLESHOOTING.md](TROUBLESHOOTING.md).
