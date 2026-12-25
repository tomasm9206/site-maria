rm -rf q; for i in 0 1 2 3; do node cap.js q 24 $i 4 & done; wait
ls q | wc -l
ffmpeg -v error -y -framerate 24 -i q/%05d.jpg -i som.wav -c:v libx264 -preset medium -crf 27 -pix_fmt yuv420p -profile:v high -c:a aac -b:a 128k -movflags +faststart -shortest filme.mp4; ls -la filme.mp4
