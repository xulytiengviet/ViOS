SUMMARY = "ViOS balanced ternary reference CLI"
LICENSE = "MIT"
LIC_FILES_CHKSUM = "file://${COMMON_LICENSE_DIR}/MIT;md5=0835ade698e0bcf8506ecda2f7b4f302"
SRC_URI = "file://vios-trit.c"
S = "${UNPACKDIR}"
do_compile() {
    ${CC} ${CFLAGS} ${LDFLAGS} -std=c11 -Wall -Wextra -o vios-trit ${S}/vios-trit.c
}
do_install() {
    install -d ${D}${bindir}
    install -m 0755 vios-trit ${D}${bindir}/vios-trit
}
