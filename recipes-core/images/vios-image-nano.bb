SUMMARY = "ViOS phase 1 Linux workstation"
LICENSE = "MIT"
require recipes-core/images/core-image-minimal.bb
IMAGE_INSTALL:append = " vios-trit procps coreutils findutils util-linux ca-certificates"
