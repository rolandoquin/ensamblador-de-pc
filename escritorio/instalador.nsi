Unicode true
!include "MUI2.nsh"
!define NOM "Ensamblador de PC"
!define CLAVE "Software\Microsoft\Windows\CurrentVersion\Uninstall\EnsambladorDePC"
Name "${NOM}"
OutFile "armado/Instalar-Ensamblador-de-PC.exe"
InstallDir "$LOCALAPPDATA\Programs\Ensamblador de PC"
RequestExecutionLevel user
!ifdef RAPIDO
SetCompressor zlib
!else
SetCompressor /SOLID lzma
SetCompressorDictSize 64
!endif
BrandingText " "
!define MUI_ICON "icono.ico"
!define MUI_UNICON "icono.ico"
!define MUI_FINISHPAGE_RUN "$INSTDIR\Ensamblador de PC.exe"
!define MUI_FINISHPAGE_RUN_TEXT "Abrir ahora"
!define MUI_FINISHPAGE_TITLE "Listo"
!define MUI_FINISHPAGE_TEXT "Quedó instalada. La encontrás en el escritorio y en el menú Inicio."
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "SpanishInternational"
VIProductVersion "1.5.0.0"
VIAddVersionKey /LANG=0 "ProductName" "${NOM}"
VIAddVersionKey /LANG=0 "FileDescription" "Instalador de ${NOM}"
VIAddVersionKey /LANG=0 "FileVersion" "1.5.0"
VIAddVersionKey /LANG=0 "LegalCopyright" ""
Section
  SetOutPath "$INSTDIR"
  RMDir /r "$INSTDIR\resources"
  File /r "${ORIGEN}/*.*"
  WriteUninstaller "$INSTDIR\Desinstalar.exe"
  CreateShortCut "$DESKTOP\${NOM}.lnk" "$INSTDIR\Ensamblador de PC.exe"
  CreateShortCut "$SMPROGRAMS\${NOM}.lnk" "$INSTDIR\Ensamblador de PC.exe"
  WriteRegStr HKCU "${CLAVE}" "DisplayName" "${NOM}"
  WriteRegStr HKCU "${CLAVE}" "DisplayIcon" "$INSTDIR\Ensamblador de PC.exe"
  WriteRegStr HKCU "${CLAVE}" "DisplayVersion" "1.5.0"
  WriteRegStr HKCU "${CLAVE}" "UninstallString" '"$INSTDIR\Desinstalar.exe"'
  WriteRegDWORD HKCU "${CLAVE}" "NoModify" 1
  WriteRegDWORD HKCU "${CLAVE}" "NoRepair" 1
  ; en las laptops con dos placas de video, Windows usa la buena para esta app (lo mismo que elegir Alto rendimiento en Configuración, Pantalla, Gráficos). Si la persona ya eligió otra cosa, se respeta
  ReadRegStr $0 HKCU "Software\Microsoft\DirectX\UserGpuPreferences" "$INSTDIR\Ensamblador de PC.exe"
  StrCmp $0 "" 0 +2
  WriteRegStr HKCU "Software\Microsoft\DirectX\UserGpuPreferences" "$INSTDIR\Ensamblador de PC.exe" "GpuPreference=2;"
SectionEnd
Section "Uninstall"
  Delete "$DESKTOP\${NOM}.lnk"
  Delete "$SMPROGRAMS\${NOM}.lnk"
  RMDir /r "$INSTDIR\resources"
  RMDir /r "$INSTDIR\locales"
  Delete "$INSTDIR\*.dll"
  Delete "$INSTDIR\*.pak"
  Delete "$INSTDIR\*.bin"
  Delete "$INSTDIR\*.dat"
  Delete "$INSTDIR\*.json"
  Delete "$INSTDIR\*.txt"
  Delete "$INSTDIR\*.html"
  Delete "$INSTDIR\LICENSE"
  Delete "$INSTDIR\version"
  Delete "$INSTDIR\*.exe"
  RMDir "$INSTDIR"
  DeleteRegValue HKCU "Software\Microsoft\DirectX\UserGpuPreferences" "$INSTDIR\Ensamblador de PC.exe"
  DeleteRegKey HKCU "${CLAVE}"
SectionEnd
