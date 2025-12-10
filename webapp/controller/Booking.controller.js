sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/MessageToast",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator"
], (Controller, JSONModel, MessageToast, Filter, FilterOperator) => {
    "use strict";

    return Controller.extend("com.capgemini.trvl.z2054trvlfinal.controller.Booking", {
        onInit() {
            // Listen for navigation to this page
            const oRouter = this.getOwnerComponent().getRouter();
            oRouter.getRoute("Booking").attachMatched(this.onRouteMatched, this);
        },

        onRouteMatched(oEvent) {
            
            const sCustomerId = oEvent.getParameter("arguments").Id;
            const oModel = this.getView().getModel();
            
            // // Bind ObjectHeader to POHeaderSet
            const sHeaderPath = "/customerSet('" + sCustomerId + "')";
            this.getView().bindElement({ path: sHeaderPath });
            
            oModel.read("/BookingSet", {
                success: (res)=>{
                    const oData = res.results
                    const filteredArray = oData.filter(items => items.Customid === sCustomerId)
                    console.log(filteredArray)
                    const oModel2 = new sap.ui.model.json.JSONModel(filteredArray)
                    this.getView().setModel(oModel2, "filteredArray");
                    // console.log(oModel2);
                    const oTable = this.byId("bookingTable")
                    oTable.bindItems({
                        path: "filteredArray>/",
                        template: this.byId("itemsColumnListItems")
                    })
                    // MessageToast.show("Showing bookings for customer: " + sCustomerId);

                },
                error:()=>{
                    alert("Error loading bookings")
                }
            })

          // Apply filter to the table
            const oTable = this.getView().byId("bookingTable");
            const oBinding = oTable.getBinding("items");

            
            // Update page title
            this.getView().byId("bookingPage").setTitle("Bookings for Customer - " + sCustomerId);
        },

        // Go back to previous page
        onNavBack() {
            const oRouter = this.getOwnerComponent().getRouter();
            oRouter.navTo("RouteCustomer");
        },
        // Navigate to items when clicking on a row
        onPress: function (oEvent) {
            var oItem = oEvent.getSource();
            var oContext = oItem.getBindingContext("filteredArray");
            // var sPath = oItem.getPath();
            // var oEncode = encodeURIComponent(sPath);
            // Save selected item globally
            sap.ui.getCore().setModel(new sap.ui.model.Context(oContext.getModel(), oContext.getPath()), "SelectedItem");

            var sCarrid = oContext.getProperty("Carrid"); 
            var sConnid = oContext.getProperty("Connid");
            var sFldate = Date.parse(oContext.getProperty("Fldate"));
            console.log("Navigating to Flight with", sCarrid, sConnid, sFldate);
            this.getOwnerComponent().getRouter().navTo("Flight", {
                Carrid: sCarrid, 
                Connid: sConnid,
                Fldate: sFldate,
                
            });
          }
    });
});