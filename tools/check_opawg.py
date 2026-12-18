"""Verifica di compatibilità con i dati OPAWG. Nessun log di produzione."""

import argparse
import hashlib
import json
from pathlib import Path
import re
from urllib.request import urlopen


REVISION = "988ea1cbe0c9bb4e7cfae470d2054e96b8bce802"
BASE = f"https://raw.githubusercontent.com/opawg/user-agents-v2/{REVISION}/src"
# L'ordine di precedenza è quello del README OPAWG.
DIGESTS = {
    "bots": "625d357508a5283f5f3316115eec99883f32fa2387452b4bc413947e040139e2",
    "apps": "24c28ffa96fe2e8fa615226c3faccdf56d81dc7dc32e0bf248238b0b2be5e395",
    "libraries": "20ae4f70bfc40905086be8c3da365c7336f4823a834e41d8e0ad8869d3882087",
    "browsers": "1b2761306ceb08a093a042c4af30dd1ff871ccc35a4b1924abb4d0c02a535f1e",
}


def load(group, directory):
    name = f"{group}.json"
    if directory is None:
        with urlopen(f"{BASE}/{name}", timeout=20) as response:
            data = response.read()
    else:
        data = (directory / name).read_bytes()
    if hashlib.sha256(data).hexdigest() != DIGESTS[group]:
        raise ValueError(f"{name} non corrisponde alla revisione {REVISION}")
    return json.loads(data)["entries"]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--offline", type=Path, help="Cartella con i quattro JSON OPAWG")
    args = parser.parse_args()
    patterns, examples = [], []
    for group in DIGESTS:
        for entry in load(group, args.offline):
            key = (group, entry["name"])
            patterns.append((key, re.compile(entry["pattern"])))
            examples.extend((sample, key) for sample in entry.get("examples", []))

    def classify(sample):
        line = sample.replace("\r", "").replace("\n", "")
        return next((key for key, pattern in patterns if pattern.search(line)), None)

    synthetic = [
        ("Spotify/1.0", ("bots", "Spotify cache service")),
        ("Spotify/9.1 Android/15", ("apps", "Spotify")),
        ("Pocket\r\n Casts/7.0", ("apps", "Pocket Casts")),
        ("PodWaveTestUnknown/1.0", None),
        ("", None),
    ]
    for sample, expected in examples + synthetic:
        actual = classify(sample)
        if actual != expected:
            raise SystemExit(f"Atteso {expected}, ottenuto {actual} per {sample!r}")
    print(f"OK · {len(patterns)} regole, {len(examples)} esempi OPAWG, "
          f"{len(synthetic)} casi sintetici")


if __name__ == "__main__":
    main()
