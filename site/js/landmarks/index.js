// Hand-made places. Each module: { ids:[...places it adds], clear:[[lon,lat,radius]...], build(ctx), update?(t, eye) }.
// Batumi's own are listed here; the other files in this folder stand at places in Tbilisi and are not registered.
import * as seafront from './seafront.js';
import * as centre from './centre.js';
import * as port from './port.js';
import * as newshore from './newshore.js';
import * as europe from './europe.js';
import * as hotels from './hotels.js';
import * as real from './real.js';
import * as beach from './beach.js';
import * as views from './views.js';
import * as flats from './flats.js';
import * as bluhotel from './bluhotel.js';
export const MODS = [seafront, centre, port, newshore, europe, hotels, real, beach, views, flats, bluhotel];
