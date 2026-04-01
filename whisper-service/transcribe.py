import sys
import whisper
from transformers import pipeline


def transcribe_with_finetuned(audio_path: str) -> str:
    pipe = pipeline(
        "automatic-speech-recognition",
        model="Lingalingeswaran/whisper-small-sinhala",
        chunk_length_s=30,
    )
    result = pipe(audio_path, generate_kwargs={"language": "si"})
    return result["text"]


def transcribe_with_base_whisper(audio_path: str) -> str:
    model = whisper.load_model("large-v3")
    result = model.transcribe(audio_path, language="si", task="transcribe")
    return result["text"]


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python transcribe.py <audio_file>", file=sys.stderr)
        sys.exit(1)

    audio_path = sys.argv[1]
    try:
        transcript = transcribe_with_finetuned(audio_path)
    except Exception as e:
        print(f"Fine-tuned failed: {e}. Falling back.", file=sys.stderr)
        transcript = transcribe_with_base_whisper(audio_path)

    print(transcript)
