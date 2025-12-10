sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/core/routing/History"
], function (Controller, History) {
    "use strict";

    return Controller.extend("com.capgemini.trvl.z2054trvlfinal.controller.Flight", {

        onInit: function () {
            var oRouter = this.getOwnerComponent().getRouter();
            oRouter.getRoute("Flight").attachPatternMatched(this._onObjectMatched, this);
        },

        _onObjectMatched: function (oEvent) {
            var sCarrid = oEvent.getParameter("arguments").Carrid;
            var sConnid = oEvent.getParameter("arguments").Connid;
            // var sFldate = Date.parse(oEvent.getParameter("arguments").Fldate);
            // var sFldate =new Date(parseInt(oEvent.getParameter("arguments").Fldate));
            var sFldate = parseInt(oEvent.getParameter("arguments").Fldate);
            var sBookid = oEvent.getParameter("arguments").Bookid;
             
           
            let date = new Date(sFldate).toISOString().split("T")[0]+"T00%3A00%3A00";
            var sPath = "/FlightSet(Carrid='" + sCarrid +
                "',Connid='" + sConnid +
                "',Fldate=" + `datetime'${date}'` + ")";
            
           const that = this;
            let tempDate = `\\/Date(${sFldate})\\/`;
            const oModel = this.getOwnerComponent().getModel();
            that._oView = this.getView();
            
            // const flightDataObject = {
            //     Carrid: sCarrid,
            //     Connid: sConnid,
            //     Fldate: `\/Date(${sFldate})\/`
            // };
            // const urlData = JSON.stringify(flightDataObject);

            oModel.read(sPath, {
                success: (oData) => {
                    console.log(oData);  
                   // oView.byId('Flightpage').bindElement(oData);
                    let jsonModel = new sap.ui.model.json.JSONModel(oData);
                    that._oView.setModel(jsonModel,"FlightDetailsModel");
                }
                , error: (oError) => { 
                    console.log(oError);
                }
            });

          // this.getView().bindElement({ path: sPath });
        },


        onNavBack: function () {
            var oHistory = sap.ui.core.routing.History.getInstance();
            var sPreviousHash = oHistory.getPreviousHash();

            if (sPreviousHash !== undefined) {
                window.history.go(-1);
            } else {
                // Fallback to Header page
                this.getOwnerComponent().getRouter().navTo("RouteCustomer", {}, true);
            }
        }


    });
});
