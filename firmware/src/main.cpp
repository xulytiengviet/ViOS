#include <Arduino.h>
#include <WiFi.h>
#include <WebServer.h>
#include <esp_system.h>
WebServer server(80);
#if defined(VIOS_SENSOR)
static const char* app="visensor";
#else
static const char* app="vitrit";
#endif
// ABI vios.trit/1: ID 0..26 -> balanced ternary, MSB first.
static void trits(int id,int* t){for(int i=2;i>=0;--i){t[i]=id%3-1;id/=3;}}
static bool selftest(){for(int i=0;i<27;++i){int t[3];trits(i,t);if(t[0]*9+t[1]*3+t[2]+13!=i)return false;}return true;}
static void status(){
  String json="{\"schema\":\"vios.device/1\",\"app\":\"";json+=app;
  json+="\",\"tritAbi\":\"vios.trit/1\",\"uptimeMs\":";json+=String(millis());
  json+=",\"freeHeap\":";json+=String(ESP.getFreeHeap());
  json+=",\"apClients\":";json+=String(WiFi.softAPgetStationNum());
  json+=",\"tritSelfTest\":";json+=(selftest()?"true":"false");json+="}";
  server.sendHeader("Cache-Control","no-store");server.send(200,"application/json",json);
}
void setup(){
  Serial.begin(115200); delay(800);
  char ssid[24], pass[25];snprintf(ssid,sizeof(ssid),"ViOS-%08lx",(unsigned long)(ESP.getEfuseMac()&0xffffffff));
  snprintf(pass,sizeof(pass),"%08lx%08lx",(unsigned long)esp_random(),(unsigned long)esp_random());
  WiFi.mode(WIFI_AP);
  if(!WiFi.softAP(ssid,pass)){Serial.println("AP failed");return;}
  Serial.printf("ViOS %s / AP %s / password %s / http://192.168.4.1\n",app,ssid,pass);
  server.on("/",HTTP_GET,[]{server.send(200,"text/html; charset=utf-8","<!doctype html><meta charset=utf-8><meta name=viewport content='width=device-width'><title>ViOS Edge</title><h1>ViOS Edge</h1><p>Read-only development firmware</p><a href='/api/v1/status'>JSON status</a>");});
  server.on("/api/v1/status",HTTP_GET,status);server.onNotFound([](){server.send(404,"text/plain","Not found");});server.begin();
}
void loop(){server.handleClient();delay(2);}
