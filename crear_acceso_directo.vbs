Set WshShell = CreateObject("WScript.Shell")
Set oShellLink = WshShell.CreateShortcut(WshShell.SpecialFolders("Desktop") & "\El Galpon.lnk")
oShellLink.TargetPath = "C:\Users\samug\PhpstormProjects\EL-Galpon\INICIAR.bat"
oShellLink.WorkingDirectory = "C:\Users\samug\PhpstormProjects\EL-Galpon"
oShellLink.Description = "Iniciar El Galpon - Sistema de Inventario"
oShellLink.IconLocation = "C:\Windows\System32\shell32.dll,13"
oShellLink.Save
WScript.Echo "✅ Acceso directo creado en el Escritorio!"

