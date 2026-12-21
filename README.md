# pm-progression-tracker

## Run locally

Serve the repository root over HTTP, then open <http://127.0.0.1:8000>:

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

The app is dependency-free. `index.html` contains the page structure, `styles.css`
contains its responsive styling and themes, and `script.js` contains the assessment
logic and interactions. Answers are saved in this browser's local storage under
`pm-progression-checker-v1`.