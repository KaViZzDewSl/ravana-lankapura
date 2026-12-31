#!/bin/bash
# waits (up to 25 s) for a quiet moment on this PC, then says how busy it is
for i in 1 2 3 4 5; do l=$(powershell -NoProfile -c "[int](Get-Counter '\Processor(_Total)\% Processor Time' -SampleInterval 2).CounterSamples[0].CookedValue"); [ "$l" -lt 45 ] && break; done; echo "PC busy: $l%"
