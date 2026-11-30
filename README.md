# WuWa events data

This repo holds a single file, `events.json`, with the current Wuthering Waves banner and event schedule. It is read by a community iCUE widget, **Wuthering Waves Timeline**, which draws a timeline of these events on the Corsair XENEON EDGE.

The schedule comes from the timeline on [wuwatracker.com](https://wuwatracker.com/timeline). This is an unofficial fan project and is not affiliated with wuwatracker or Kuro Games.

## How it is updated

`events.json` is updated by hand when a new patch adds banners or events. The data is copied from the timeline page in a browser, with a small console snippet, and pasted into this file. Nothing here runs automatically.

## File format

```json
{
  "t": 1796000000000,
  "raw": {
    "banners": [ { "name": "...", "description": "...", "color": "#aabbcc",
                   "startDate": "2026-12-03 10:00:00", "endDate": "2026-12-21 11:59:59",
                   "isCstStart": false, "banner": { "group": 1 } } ],
    "activities": [ { "name": "...", "description": "...", "color": "#aabbcc",
                      "startDate": "2026-11-23 03:59:59", "endDate": "2026-12-21 03:59:59",
                      "isCstStart": false, "group": 4 } ]
  }
}
```

- `t` is when the file was captured (milliseconds since 1970).
- Dates have no time zone. If `isCstStart` is `true`, the start is in UTC+8 on every server. Otherwise it is in the selected server's local time, and end times are always in the server's local time.
- `banner.group` (1 to 6) is the lane a banner appears in, and `group` on activities identifies a recurring series.

## Credit

Event data: [wuwatracker.com](https://wuwatracker.com).
