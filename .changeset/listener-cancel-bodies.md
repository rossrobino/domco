---
"domco": patch
---

`nodeListener` cancels a response body it won't send, so the stream and whatever feeds it are released: when the client disconnected before the app or `onError` answered, or when Node rejects a response header. Over HTTP/2, `request.signal` now aborts when the client closes the stream; before, Node's `finish` event on a reset stream was taken to mean the response was sent.
