# 음성 만들기

`src/audio`의 소리는 [Kokoro](https://github.com/thewh1teagle/kokoro-onnx) 음성 모델(Apache 2.0)로 만들었다. 앱 실행에는 필요 없고, 소리를 더하거나 바꿀 때만 쓴다.

1. `pip install kokoro-onnx soundfile scipy pyworld "setuptools<80"` (ffmpeg도 필요)
2. 위 저장소의 `model-files-v1.0`에서 `kokoro-v1.0.onnx`, `voices-v1.0.bin`을 작업 폴더에 받고 `raw` 폴더를 만든다.
3. 작업 폴더에서 `python <이 폴더>/g3.py af_heart`, `python <이 폴더>/g3.py af_bella`로 단어를 만든다.
4. 자음 전체: `g4.py 0`, `g4.py 1`로 단어를, `mk2.py`로 낱소리 후보와 단어 파일을 만든다. 자를 위치는 `on.py`의 그림에서 확인한다.
5. (행성 m만) `python <이 폴더>/mk.py`로 앞뒤를 다듬고 낱소리를 잘라 `src/audio`에 저장한다.
6. 단모음: `g7.py`~`g10.py`(번호가 있는 것은 0, 1) 다음에 `mk5.py`. 모음은 `fm.py`로 포먼트를 재서 제 소리인지 확인한다.
7. /l/: `g11.py` 0·1·2 다음에 `mk6.py`. 알파벳 이름: `g12.py` 0·1·2 다음에 `mk7.py`. 검수 뒤 다시 만든 l, u, E, H: `g13.py` 0·1·2 다음에 `mk8.py`.
8. 이중자음: `g14.py` 0·1·2 다음에 `mk9.py`.
9. 장모음 단어: `g16.py` 0·1·2 다음에 `mk10.py`.

주의
- 속도는 1.0으로 만든다. 더 느리게 하면 단어 앞에 잡소리가 붙는다.
- 낱소리(/m/, /s/, /t/)는 단어 속의 해당 구간을 잘라 쓴다. 낱소리만 시키면 모음이 섞인다.
- p, k, x로 끝나는 짧은 단어는 문장으로 말하게 한 뒤 잘라 쓴다(`g5.py`, `mk3.py`). 단어만 시키면 끝에 모음이 붙기 쉽다.
- 미국식 목소리(af_heart)의 첫 l은 어두워서 떼어 놓으면 w처럼 들린다. 낱소리 l은 영국식 목소리에서 가져온다.
