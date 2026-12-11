importScripts('engine.js');onmessage=e=>{try{postMessage({result:WirdCalibratedFeedback.run(e.data)})}catch(error){postMessage({error:error.message})}};
