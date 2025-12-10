sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/MessageToast",
    "sap/m/MessageBox",
    "sap/ui/core/Fragment",
    "sap/ui/model/json/JSONModel"
], (Controller, MessageToast, MessageBox, Fragment, JSONModel) => {
    "use strict";

    return Controller.extend("com.capgemini.trvl.z2054trvlfinal.controller.Customer", {
        onInit() {
            // Get the data model and set it to the view
            let oModel = this.getOwnerComponent().getModel();
            this.getView().setModel(oModel);

            // Create view model for dialog state
            const oViewModel = new JSONModel({
                dialogTitle: "",
                saveButtonText: "",
                isCreate: false
            });
            this.getView().setModel(oViewModel, "viewModel");

            // Load data from backend
            oModel.read("/customerSet",{
                 success: function(oData) {
                    MessageToast.show("Data loaded successfully");
                    console.log("Booking:", oData);
                 },
                 error : function(oError) {
                    MessageToast.show("Error loading data");
                    console.log("Error:", oError);
                 }
            });  
        },

        // Handle table selection change
        onSelectionChange(oEvent) {
            const oTable = this.byId("customerTable");
            const aSelectedItems = oTable.getSelectedItems();
            const bHasSelection = aSelectedItems.length > 0;
            const bSingleSelection = aSelectedItems.length === 1;
            
            // Enable/disable buttons based on selection
            this.byId("editButton").setEnabled(bSingleSelection);
            this.byId("deleteButton").setEnabled(bHasSelection);
        },

        // Navigate to items when clicking on a row
        onPress(oEvent){
            const oBindingContext = oEvent.getSource().getBindingContext();
            const sId = oBindingContext.getProperty("Id");
            const oRouter = this.getOwnerComponent().getRouter();
            oRouter.navTo("Booking",{
                Id : sId
            });
        },

        // Create new purchase order
        async onCreatePress() {
            this._openDialog(true, null);
        },

        // Edit selected purchase order
        async onEditPress() {
            const oTable = this.byId("customerTable");
            const aSelectedItems = oTable.getSelectedItems();
            if (aSelectedItems.length === 0) {
                MessageToast.show("Select a row to edit");
                return;
            }
            
            const oSelectedItem = aSelectedItems[0];
            const oBindingContext = oSelectedItem.getBindingContext();
            this._openDialog(false, oBindingContext);
        },

        // Delete selected purchase order(s)
        onDeletePress() {
            const oTable = this.byId("customerTable");
            const aSelectedItems = oTable.getSelectedItems();
            
            if (aSelectedItems.length === 0) {
                MessageToast.show("Select row(s) to delete");
                return;
            }
            
            const iCount = aSelectedItems.length;
            const sMessage = iCount === 1 ? 
                `Are you sure you want to delete the selected Customer?` :
                `Are you sure you want to delete ${iCount} selected Cusromer?`;
            
            MessageBox.confirm(sMessage, {
                title: "Confirm Deletion",
                onClose: (oAction) => {
                    if (oAction === MessageBox.Action.OK) {
                        this._deletePurchaseOrders(aSelectedItems);
                    }
                }
            });
        },

        // Open dialog for create or edit
        async _openDialog(bIsCreate, oBindingContext) {
            const oViewModel = this.getView().getModel("viewModel");
            
            // Set dialog properties
            oViewModel.setProperty("/isCreate", bIsCreate);
            oViewModel.setProperty("/dialogTitle", bIsCreate ? "Create Customer" : "Edit Customer ");
            oViewModel.setProperty("/saveButtonText", bIsCreate ? "Create" : "Update");
            
            if (!this._oDialog) {
                this._oDialog = await Fragment.load({
                    id: this.getView().getId(),
                    name: "com.capgemini.trvl.z2054trvlfinal.view.fragments.CreateEditDialog",
                    controller: this
                });
                this.getView().addDependent(this._oDialog);
            }
            
            if (bIsCreate) {
                // Create new entry in the model
                const oModel = this.getView().getModel();
                const oNewEntry = oModel.createEntry("/customerSet", {
                    properties: {
                        Id: "",
                        Name: "",
                        Street: "",
                        Postcode: "",
                        City: "",
                        Country: "",
                        Telephone: "",
                        Custtype: "",
                        Email: ""
                        
                    }
                });
                this._oDialog.setBindingContext(oNewEntry);
            } else {
                // Edit existing entry
                this._oDialog.setBindingContext(oBindingContext);
            }
            
            this._oDialog.open();
        },

        // Save the purchase order (create or update)
        onSavePress() {
            const oModel = this.getView().getModel();
            const oViewModel = this.getView().getModel("viewModel");
            const bIsCreate = oViewModel.getProperty("/isCreate");
            
            oModel.submitChanges({
                success: () => {
                    const sMessage = bIsCreate ? "Customer created successfully" : "Customer updated successfully";
                    MessageToast.show(sMessage);
                    this._oDialog.close();
                    this._refreshTable();
                },
                error: (oError) => {
                    const sMessage = bIsCreate ? "Failed to create Customer" : "Failed to update Customer";
                    MessageToast.show(sMessage);
                    console.error("Save Error:", oError);
                }
            });
        },

        // Cancel and close dialog
        onCancelPress() {
            const oModel = this.getView().getModel();
            
            // Reset any changes
            if (oModel.hasPendingChanges()) {
                oModel.resetChanges();
            }
            
            this._oDialog.close();
        },

        // Delete purchase orders
        _deletePurchaseOrders(aSelectedItems) {
            const oModel = this.getView().getModel();
            let iDeletedCount = 0;
            const iTotalCount = aSelectedItems.length;
            
            aSelectedItems.forEach((oItem) => {
                const oBindingContext = oItem.getBindingContext();
                oModel.remove(oBindingContext.getPath(), {
                    success: () => {
                        iDeletedCount++;
                        if (iDeletedCount === iTotalCount) {
                            const sMessage = iTotalCount === 1 ? 
                                "Customer deleted successfully" :
                                `${iTotalCount} Customers deleted successfully`;
                            MessageToast.show(sMessage);
                            this._refreshTable();
                        }
                    },
                    error: (oError) => {
                        MessageToast.show("Failed to delete Customer");
                        console.error("Delete Error:", oError);
                    }
                });
            });
        },

        // Refresh table and reset selection
        _refreshTable() {
            const oTable = this.byId("customerTable");
            
            // Clear selection and disable buttons
            oTable.removeSelections();
            this.byId("editButton").setEnabled(false);
            this.byId("deleteButton").setEnabled(false);
            
            // Refresh table binding
            oTable.getBinding("items").refresh();
        }
    });
});