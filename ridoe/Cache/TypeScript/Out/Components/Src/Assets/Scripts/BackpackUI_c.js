if (script.onAwake) {
    script.onAwake();
    return;
}
function checkUndefined(property, showIfData) {
    for (var i = 0; i < showIfData.length; i++) {
        if (showIfData[i][0] && script[showIfData[i][0]] != showIfData[i][1]) {
            return;
        }
    }
    if (script[property] == undefined) {
        throw new Error("Input " + property + " was not provided for the object " + script.getSceneObject().name);
    }
}
// @input SceneObject backpackContainer
// @input AssignableType recordButton
// @input AssignableType_1 photoButton
// @input AssignableType_2 sendButton
// @input AssignableType_3 closeButton
// @input AssignableType_4 microphoneRecorder
// @input Component.Text debugText
if (!global.BaseScriptComponent) {
    function BaseScriptComponent() {}
    global.BaseScriptComponent = BaseScriptComponent;
    global.BaseScriptComponent.prototype = Object.getPrototypeOf(script);
    global.BaseScriptComponent.prototype.__initialize = function () {};
    global.BaseScriptComponent.getTypeName = function () {
        throw new Error("Cannot get type name from the class, not decorated with @component");
    };
}
var Module = require("../../../../Modules/Src/Assets/Scripts/BackpackUI");
Object.setPrototypeOf(script, Module.BackpackUI.prototype);
script.__initialize();
let awakeEvent = script.createEvent("OnAwakeEvent");
awakeEvent.bind(() => {
    checkUndefined("backpackContainer", []);
    checkUndefined("recordButton", []);
    checkUndefined("photoButton", []);
    checkUndefined("sendButton", []);
    checkUndefined("closeButton", []);
    checkUndefined("microphoneRecorder", []);
    checkUndefined("debugText", []);
    if (script.onAwake) {
       script.onAwake();
    }
});
