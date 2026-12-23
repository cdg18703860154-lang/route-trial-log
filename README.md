# Route Trial Log

Compare two routes on the same course. A fast finish answers one question. The fraction of starts that beat a target answers another. A restart matters for the second question, even though it has no finish time.

## Try it offline

Download this repository, unzip it, and open `index.html` with `route-stats.js` beside it. Choose **Try sample** to load fictional attempts or type your own. The page does not need a server, a login or a network connection. Copy your entries before closing the tab if you want to keep them.

- Enter times in seconds or minutes and seconds, such as `92.30` or `1:32.30`. Use up to two decimal places.
- Separate starts with spaces, commas or line breaks. Mark a restart with `X` or `DNF`. Leave unattempted slots blank.
- Pick the target before comparing. A finish exactly on the target does not beat it.

## A five-start example

| Route | Attempts | Median finish | Below 95 s |
| --- | --- | --- | --- |
| A | 92.30, 94.20, 95.50, 93.80, 94.60 | 94.20 s | 4 of 5 |
| B | 90.50, 91.10, 94.40, X, X | 91.10 s | 3 of 5 |

B had a faster median by 3.10 seconds. A got under 95 seconds more often. These figures describe just those ten attempts. Try alternating routes over a second set to see if the result holds.

The median uses only completed runs and appears after three finishes per route. For an even number of times it averages the two middle values. Times are parsed as integer hundredths. For example, the midpoint of 1.00 and 1.01 seconds is 1.005 seconds, so the median can have a third decimal place.

## A practice idea

On the Manhattan course, choose one turn and alternate between an early and a late swing release. Keep the rest of the route the same. The [Swingverse time trial rules](https://swingverse.io/time-trial) describe the start and the 17 checkpoints that define a full run. Log a time only after the last checkpoint.

I operate the .io version of Swingverse. Jake Fitzgerald created the original game. This independent tool takes manual entries and does not connect to the game. AI assisted with the implementation, tests and documentation.

## Run the tests

Use Node.js 20 or newer. No packages are required.

```sh
node --test route-stats.test.cjs
```
