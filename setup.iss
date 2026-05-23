[Setup]
AppName=Auro Accounting
AppVersion=1.0
DefaultDirName={autopf}\Auro Accounting
DefaultGroupName=Auro Accounting
UninstallDisplayIcon={app}\accounting.exe
Compression=lzma
SolidCompression=yes
OutputDir=userdocs:Inno Setup Outputs
SetupIconFile=internal/tray/assets/icon.ico

[Files]
Source: "accounting.exe"; DestDir: "{app}"; Flags: ignoreversion

[Icons]
Name: "{group}\Auro Accounting"; Filename: "{app}\accounting.exe"

[Run]
; Automatically install the service during setup
Filename: "{app}\accounting.exe"; Parameters: "install"; Flags: runhidden
Filename: "{app}\accounting.exe"; Parameters: "start"; Flags: runhidden

[UninstallRun]
; Automatically stop and remove the service during uninstall
Filename: "{app}\accounting.exe"; Parameters: "stop"; Flags: runhidden
Filename: "{app}\MyService.exe"; Parameters: "uninstall"; Flags: runhidden
