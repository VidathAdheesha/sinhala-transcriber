import gradio as gr
from transformers import pipeline

pipe = pipeline(
    "automatic-speech-recognition",
    model="Lingalingeswaran/whisper-small-sinhala",
    chunk_length_s=30,
)


def transcribe(audio_path):
    result = pipe(audio_path, generate_kwargs={"language": "si"})
    return result["text"]


demo = gr.Interface(
    fn=transcribe,
    inputs=gr.Audio(type="filepath", label="Upload Sinhala Audio"),
    outputs=gr.Textbox(label="Transcript (සිංහල)"),
    title="සිංහල Transcriber",
    description="Upload an audio file to transcribe Sinhala speech to text.",
)

demo.launch()
