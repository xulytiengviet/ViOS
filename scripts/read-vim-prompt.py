"""Verified local VIM1 read through the official Demand CLI; no keys in browser."""
import argparse
import os
from pathlib import Path
import subprocess
import sys

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("archive",type=Path)
    p.add_argument("name")
    p.add_argument("output",type=Path)
    p.add_argument("--demand",type=Path,required=True)
    p.add_argument("--trusted-signer",type=Path,required=True)
    p.add_argument("--recipient-seed",type=Path,required=True)
    a=p.parse_args()
    with a.archive.open("rb") as f:
        if f.read(4)!=b"VIM1":
            p.error("VIM1 required")
    cli=a.demand.resolve()/"vim_cli.py"
    if not cli.is_file():
        p.error("Demand CLI not found")
    if a.output.exists():
        p.error("Output already exists")
    # POSIX plaintext output must not be readable by other users.
    # Windows users must enforce private directory ACLs separately.
    os.umask(0o077)
    subprocess.run([sys.executable,str(cli),"read",str(a.archive.resolve()),a.name,str(a.output.resolve()),"--trusted-signer",str(a.trusted_signer.resolve()),"--recipient-seed",str(a.recipient_seed.resolve())],check=True,timeout=120)
    print("Verified document extracted locally. Import it manually into ViOS Prompt Reader.")

if __name__=="__main__":
    main()
