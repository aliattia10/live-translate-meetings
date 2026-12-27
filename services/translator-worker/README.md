# Translator worker

Slice 3 will add the LiveKit Agent that joins each room, transcribes speech, translates into active target languages, and publishes caption events.

This folder is reserved so the web app and worker can share room names, language codes, and caption event shapes.

Do not add OmniVoice, `espeak-ng`, `phonemizer`, or `pykakasi`.
