# Install Dependencies

```
npm install serialport express body-parser
```

# Ensure serialport is installed correctly
```
node -e "require('serialport').SerialPort.list().then(console.log)"
```
### Response
```
[
  {
    "path": "/dev/ttyUSB0",
    "manufacturer": "Silicon Labs",
    "serialNumber": "12345ABC",
    "productId": "EA60"
  }
]
```

### If you get an error like 
```
Cannot open ESP32 serial: Error: Permission denied, cannot open /dev/ttyUSB0
```

Fix: Add your user to the dialout group
```
sudo usermod -a -G dialout $USER
```

Also add to tty group (Ubuntu sometimes requires both):
```
sudo usermod -a -G tty $USER
```

Restart your system OR logout/login:
```
reboot
```

Test after reboot:
Check permissions:

```aiignore
ls -l /dev/ttyUSB0
```
You should see something like:

```aiignore
crw-rw---- 1 root dialout 188, 0 Nov 24 10:30 /dev/ttyUSB0
```


If your username is in dialout, it will work.
Check with:
```aiignore
groups
```

It must show:

```aiignore
... dialout tty ...
```

🚀 After fixing permissions
Run again:

```aiignore
node local-bridge.js
```

It should now open the port:

```aiignore
Trying to connect ESP32: /dev/ttyUSB0
ESP32 Connected via USB
Local Bridge Running → http://localhost:3000
```