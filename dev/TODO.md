![duplistatus](../documentation/static/img/duplistatus_banner.png)

# TODO List





**Table of Contents**

- [Fix](#fix)
- [Changes needed](#changes-needed)
- [New Features (planned or under analysis)](#new-features-planned-or-under-analysis)
- [Nice to have](#nice-to-have)



  
  


## Fix

none

  


## Changes needed

none

  


## New Features (planned or under analysis)

- Feature Request: Control of Backup Client (see https://github.com/wsj-br/duplistatus/issues/35)


- if we have the server password, check if we can apply the necessary configurations directly to the server, for instance:

```bash
--send-http-url=http://g5-server.tail92c7a.ts.net:9666/api/upload
--send-http-result-output-format=Json
--send-http-log-level=Information
--send-http-max-log-lines=500
--allow-paths-in-log-messages=True
--machine-name=oc-micro
```

- check if make sense to group servers in a hierarchy

  


## Nice to have

none



