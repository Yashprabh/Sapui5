sap.ui.define([
    "sap/ui/core/UIComponent",
    "com/capgemini/trvl/z2054trvlfinal/model/models"
], (UIComponent, models) => {
    "use strict";

    return UIComponent.extend("com.capgemini.trvl.z2054trvlfinal.Component", {
        metadata: {
            manifest: "json",
            interfaces: [
                "sap.ui.core.IAsyncContentCreation"
            ]
        },

        init() {
            // call the base component's init function
            UIComponent.prototype.init.apply(this, arguments);

            // set the device model
            this.setModel(models.createDeviceModel(), "device");

            // enable routing
            this.getRouter().initialize();
        }
    });
});