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
// @input Component.Image thoughtBubbleImage
// @input Component.Text thoughtBubbleText
// @input AssignableType fetchCatFacts
// @input AssignableType_1 catInteractable
// @input Component.AnimationPlayer animationPlayer
// @input Component.Image hintImage
// @input AssignableType_2 previousNext
// @input SceneObject previousNextParent
// @input SceneObject microphoneRecorderUI
// @input AssignableType_3 kittyController
// @input AssignableType_4 backpackUI
// @input AssignableType_5 mapPanel
// @input string pairCode
// @input string userName
if (!global.BaseScriptComponent) {
    function BaseScriptComponent() {}
    global.BaseScriptComponent = BaseScriptComponent;
    global.BaseScriptComponent.prototype = Object.getPrototypeOf(script);
    global.BaseScriptComponent.prototype.__initialize = function () {};
    global.BaseScriptComponent.getTypeName = function () {
        throw new Error("Cannot get type name from the class, not decorated with @component");
    };
}
var Module = require("../../../../Modules/Src/Assets/Scripts/CatFactAnimator");
Object.setPrototypeOf(script, Module.CatFactAnimator.prototype);
script.__initialize();
let awakeEvent = script.createEvent("OnAwakeEvent");
awakeEvent.bind(() => {
    checkUndefined("thoughtBubbleImage", []);
    checkUndefined("thoughtBubbleText", []);
    checkUndefined("fetchCatFacts", []);
    checkUndefined("catInteractable", []);
    checkUndefined("animationPlayer", []);
    checkUndefined("hintImage", []);
    checkUndefined("previousNext", []);
    checkUndefined("previousNextParent", []);
    checkUndefined("microphoneRecorderUI", []);
    checkUndefined("kittyController", []);
    checkUndefined("backpackUI", []);
    checkUndefined("mapPanel", []);
    checkUndefined("pairCode", []);
    checkUndefined("userName", []);
    if (script.onAwake) {
       script.onAwake();
    }
});
