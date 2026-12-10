/* SPDX-License-Identifier: MIT */
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <errno.h>
static int decode(int id,int8_t t[3]){if(id<0||id>26)return -1;t[0]=id/9-1;t[1]=(id/3)%3-1;t[2]=id%3-1;return 0;}
static int encode(const int8_t t[3]){for(int i=0;i<3;i++)if(t[i]<-1||t[i]>1)return -1;return 13+9*t[0]+3*t[1]+t[2];}
static int pack(const int8_t t[5]){int b=0;for(int i=0;i<5;i++){if(t[i]<-1||t[i]>1)return -1;b=b*3+t[i]+1;}return b;}
static int unpack(int b,int8_t t[5]){if(b<0||b>242)return -1;for(int i=4;i>=0;i--){t[i]=b%3-1;b/=3;}return 0;}
static int selftest(void){int8_t t[5];for(int i=0;i<27;i++)if(decode(i,t)||encode(t)!=i)return 1;for(int i=0;i<243;i++)if(unpack(i,t)||pack(t)!=i)return 1;puts("PASS: 27 Base27 IDs; 243 packed states");return 0;}
int main(int argc,char **argv){if(argc==2&&!strcmp(argv[1],"selftest"))return selftest();if(argc==3&&!strcmp(argv[1],"id")){char *end;errno=0;long n=strtol(argv[2],&end,10);int8_t t[3];if(errno||end==argv[2]||*end||n<0||n>26||decode((int)n,t))return 2;printf("%d %d %d\n",t[0],t[1],t[2]);return 0;}fprintf(stderr,"vios-trit id 0..26 | selftest\n");return 2;}
